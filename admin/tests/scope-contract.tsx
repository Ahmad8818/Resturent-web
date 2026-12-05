import React from 'react';
import { createRoot } from 'react-dom/client';
import api from '../src/config/api';
import authApi from '../src/services/authApi';
import { AuthProvider, useAuth } from '../src/context/AuthContext';
import { BranchProvider, useBranch } from '../src/context/BranchContext';
import { useReviewsQuery } from '../src/hooks/review';

const account = (id: string) => ({ _id: id, name: id, role: 'admin', restaurantId: id, status: 'Active', verify_email: true });
const frames: string[] = [];
let release: (() => void) | undefined;
api.defaults.adapter = async config => {
  const id = JSON.parse(localStorage.getItem('currentUser')!)._id;
  const branch = String(config.headers['x-branch-id']);
  if (config.url === '/branches') return { data: { data: [1,2].map(i=>({_id:id+i,name:id+i})),
    scope:{restaurantId:id,canSelectAll:true} }, status:200,statusText:'OK',headers:{},config };
  if (config.url !== '/reviews' || config.headers['x-restaurant-id'] !== id || config.params.branchId !== branch) throw Error('Scope mismatch');
  if (branch === 'A1') await new Promise<void>(resolve => { release=resolve; });
  return {data:{data:{reviews:[{review:'row-'+branch}]}},status:200,statusText:'OK',headers:{},config};
};
authApi.defaults.adapter = async config => ({data: {data: config.url === '/auth/staff/me' ? account('A') :
  {user:account('B'),accessToken:'fixture-B'}},status:200,statusText:'OK',headers:{},config});
localStorage.setItem('currentUser',JSON.stringify(account('A')));
localStorage.setItem('accessToken','fixture-A');
function Panel() {
  const { user, login, logout } = useAuth();
  const { selectedBranchId, setSelectedBranch } = useBranch();
  const reviews = useReviewsQuery();
  const row = reviews.data?.[0]?.review || '-';
  frames.push([user?._id,selectedBranchId,row].join('/'));
  return <div><span id="view">{user?._id}/{selectedBranchId}/{row}</span>
    <button id="switch" onClick={()=>setSelectedBranch('A2')}>Switch</button>
    <button id="logout" onClick={()=>void logout()}>Logout</button>
    <button id="login" onClick={()=>void login('test@example.test','fixture')}>Login</button></div>;
}
const until=async (ok:()=>boolean)=>{ for(let i=0;i<150;i++){ if(ok())return; await new Promise(r=>setTimeout(r,20)); } throw Error('Timed out at '+document.getElementById('view')?.textContent); };
const view=()=>document.getElementById('view')?.textContent;
async function verify(){
  createRoot(document.getElementById('root')!).render(<AuthProvider><BranchProvider><Panel/></BranchProvider></AuthProvider>);
  await until(()=>Boolean(release));
  document.getElementById('switch')!.click();
  await until(()=>view()==='A/A2/row-A2');
  release!();
  document.getElementById('logout')!.click();
  await until(()=>!localStorage.getItem('currentUser') && !!document.getElementById('login'));
  if(localStorage.getItem('selectedBranchId') || localStorage.getItem('restaurantId'))throw Error('Persisted selection survived logout');
  document.getElementById('login')!.click();
  await until(()=>view()==='B/B1/row-B1');
  if(frames.some(f=>(f.startsWith('B/') && f.includes('row-A')) || f==='A/A2/row-A1'))throw Error('Stale frame');
}
verify().then(()=>document.getElementById('evidence')!.textContent='PASS').catch(e=>document.getElementById('evidence')!.textContent=String(e));
