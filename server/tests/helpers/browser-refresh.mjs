export async function verifyRefresh(axios, client, secondClient, project) {
    const branchKey = project === 'admin' ? 'selectedBranchId' : 'selectedBranchId:alpha';
    const signIn = (id, token) => {
        localStorage.setItem('currentUser', JSON.stringify({_id:id}));
        localStorage.setItem('accessToken', token);
        localStorage.setItem(branchKey, id + '1');
    };
    function check(value, message) { if (!value) throw new Error(message); }
    function deferred() {
        let release;
        const promise = new Promise(resolve => { release = resolve; });
        return {promise, release};
    }
    for (const scenario of ['same', 'branch', 'account', 'logout', 'different-cookie']) {
        signIn('A', 'before-' + scenario);
        const started = deferred(), finish = deferred();
        let refreshes = 0, writes = 0;
        axios.defaults.adapter = async config => {
            const input = JSON.parse(config.data);
            check(input.expectedUserId === 'A' && input.accessTokenTransport === 'bearer', 'Refresh identity');
            refreshes++;
            started.release();
            await finish.promise;
            return {config, status:200, headers:{}, data:{data:{accessToken:'renewed-' + scenario,
                user:{_id:scenario === 'different-cookie' ? 'B' : 'A'}}}};
        };
        const adapter = async config => {
            if (config.headers.get('Authorization') === 'Bearer before-' + scenario)
                throw new axios.AxiosError('Fixture expired', undefined, config, undefined, {config, status:401});
            check(config.headers.get('Authorization') === 'Bearer renewed-' + scenario, 'Retried identity');
            writes++;
            return {config, status:200, headers:{}, data:{}};
        };
        client.defaults.adapter = secondClient.defaults.adapter = adapter;
        const outcomes = Promise.allSettled([client.post('/fixture/write'), secondClient.post('/fixture/write')]);
        await started.promise;
        if (scenario === 'branch') localStorage.setItem(branchKey, 'A2');
        if (scenario === 'account') signIn('B', 'new-account');
        if (scenario === 'logout') localStorage.clear();
        finish.release();
        const results = await outcomes;
        check(refreshes === 1, 'Concurrent refresh count');
        check(writes === (scenario === 'same' ? 2 : 0), 'Replay crossed context');
        check(results.every(r => r.status === (scenario === 'same' ? 'fulfilled' : 'rejected')), 'Request outcome');
        if (scenario === 'account') check(localStorage.getItem('accessToken') === 'new-account', 'Account replaced');
        if (scenario === 'logout') check(!localStorage.getItem('accessToken'), 'Logout reversed');
        if (scenario === 'different-cookie') check(localStorage.getItem('accessToken') === 'before-' + scenario, 'Wrong account accepted');
    }
}
