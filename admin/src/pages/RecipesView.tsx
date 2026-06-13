// import React, { useState, useEffect } from 'react';
// import { Search, Save, Trash2, Plus, X, BookOpen, ChevronRight, HelpCircle, RefreshCw } from 'lucide-react';
// import { GlassCard } from '../components/ui/Cards';
// import { Alert } from '../components/Alert';
// import { IMenuItem, IInventoryItem, IRecipe, IRecipeIngredient } from '../types';
// import { menuService } from '../services/menuService';
// import inventoryService from '../services/inventoryService';
// import recipeService from '../services/recipeService';
// import toast from 'react-hot-toast';

// export const RecipesView = () => {
//   const [products, setProducts] = useState<IMenuItem[]>([]);
//   const [inventoryItems, setInventoryItems] = useState<IInventoryItem[]>([]);
//   const [selectedProduct, setSelectedProduct] = useState<IMenuItem | null>(null);
  
//   // Recipe states
//   const [recipe, setRecipe] = useState<IRecipe | null>(null);
//   const [recipeIngredients, setRecipeIngredients] = useState<IRecipeIngredient[]>([]);

//   // UI States
//   const [isLoadingProducts, setIsLoadingProducts] = useState(true);
//   const [isLoadingRecipe, setIsLoadingRecipe] = useState(false);
//   const [isSaving, setIsSaving] = useState(false);
//   const [searchQuery, setSearchQuery] = useState('');
//   const [error, setError] = useState<string | null>(null);

//   useEffect(() => {
//     const initLoad = async () => {
//       try {
//         setIsLoadingProducts(true);
//         const [prodList, invList] = await Promise.all([
//           menuService.getAllMenuItems(),
//           inventoryService.getInventoryItems()
//         ]);
//         setProducts(prodList);
//         setInventoryItems(invList);
//       } catch (err: any) {
//         console.error(err);
//         setError(err?.response?.data?.message || 'Failed to load menu items or inventory');
//       } finally {
//         setIsLoadingProducts(false);
//       }
//     };
//     initLoad();
//   }, []);

//   const selectProduct = async (product: IMenuItem) => {
//     setSelectedProduct(product);
//     setRecipe(null);
//     setRecipeIngredients([]);
//     setError(null);
    
//     try {
//       setIsLoadingRecipe(true);
//       const data = await recipeService.getRecipe(product._id);
//       if (data) {
//         setRecipe(data);
//         setRecipeIngredients(data.ingredients);
//       } else {
//         // No recipe yet, start with empty ingredients
//         setRecipeIngredients([]);
//       }
//     } catch (err: any) {
//       console.error(err);
//       toast.error(err?.response?.data?.message || 'Failed to fetch recipe details');
//     } finally {
//       setIsLoadingRecipe(false);
//     }
//   };

//   const addIngredientRow = () => {
//     if (inventoryItems.length === 0) {
//       toast.error('No inventory items available. Create ingredients first!');
//       return;
//     }
//     const defaultItem = inventoryItems[0];
//     setRecipeIngredients([
//       ...recipeIngredients,
//       {
//         inventoryItemId: defaultItem._id,
//         quantityRequired: 1,
//         unit: defaultItem.unit
//       }
//     ]);
//   };

//   const updateIngredientRow = (index: number, field: keyof IRecipeIngredient, value: any) => {
//     const updated = [...recipeIngredients];
    
//     if (field === 'inventoryItemId') {
//       const selectedInv = inventoryItems.find(item => item._id === value);
//       updated[index] = {
//         ...updated[index],
//         inventoryItemId: value,
//         unit: selectedInv ? selectedInv.unit : updated[index].unit
//       };
//     } else {
//       updated[index] = {
//         ...updated[index],
//         [field]: value
//       };
//     }
    
//     setRecipeIngredients(updated);
//   };

//   const removeIngredientRow = (index: number) => {
//     setRecipeIngredients(recipeIngredients.filter((_, idx) => idx !== index));
//   };

//   const handleSaveRecipe = async () => {
//     if (!selectedProduct) return;

//     // Validate rows
//     if (recipeIngredients.length === 0) {
//       toast.error('Please add at least one ingredient');
//       return;
//     }

//     // Check duplicate ingredients
//     const ids = recipeIngredients.map(r => typeof r.inventoryItemId === 'string' ? r.inventoryItemId : (r.inventoryItemId as IInventoryItem)._id);
//     if (new Set(ids).size !== ids.length) {
//       toast.error('Duplicate ingredients found. Please combine quantities.');
//       return;
//     }

//     for (const row of recipeIngredients) {
//       if (row.quantityRequired <= 0) {
//         toast.error('Ingredient quantity must be positive');
//         return;
//       }
//     }

//     try {
//       setIsSaving(true);
//       // Normalize: if inventoryItemId came back as a populated object, extract its _id string
//       const normalizedIngredients = recipeIngredients.map(row => ({
//         inventoryItemId: typeof row.inventoryItemId === 'string'
//           ? row.inventoryItemId
//           : (row.inventoryItemId as IInventoryItem)._id,
//         quantityRequired: row.quantityRequired,
//         isOptional: row.isOptional,
//       }));
//       const saved = await recipeService.upsertRecipe(selectedProduct._id, normalizedIngredients as any);
//       setRecipe(saved);
//       toast.success(`Recipe for ${selectedProduct.name} saved successfully!`);
//     } catch (err: any) {
//       toast.error(err?.response?.data?.message || 'Failed to save recipe');
//     } finally {
//       setIsSaving(false);
//     }
//   };

//   const handleDeleteRecipe = async () => {
//     if (!selectedProduct || !recipe) return;

//     if (!window.confirm(`Are you sure you want to delete the recipe for ${selectedProduct.name}?`)) {
//       return;
//     }

//     try {
//       setIsSaving(true);
//       await recipeService.deleteRecipe(selectedProduct._id);
//       setRecipe(null);
//       setRecipeIngredients([]);
//       toast.success(`Recipe for ${selectedProduct.name} deleted`);
//     } catch (err: any) {
//       toast.error(err?.response?.data?.message || 'Failed to delete recipe');
//     } finally {
//       setIsSaving(false);
//     }
//   };

//   const filteredProducts = products.filter(p =>
//     p.name.toLowerCase().includes(searchQuery.toLowerCase())
//   );

//   return (
//     <div className="space-y-6 animate-in fade-in duration-500">
//       {/* Header */}
//       <div>
//         <h1 className="text-3xl font-bold text-white tracking-tight">Recipe Builder</h1>
//         <p className="text-sm text-gray-400 mt-1 flex items-center gap-2">
//           <span className="inline-block w-2 h-2 bg-indigo-500 rounded-full animate-pulse" />
//           Assign inventory ingredients to menu products to compute availability cache.
//         </p>
//       </div>

//       {error && <Alert type="error" message={error} />}

//       <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
//         {/* Left Pane - Products List */}
//         <div className="lg:col-span-4 flex flex-col gap-4">
//           <GlassCard className="p-4 border-white/5 bg-white/[0.02]">
//             <div className="relative">
//               <Search className="absolute left-3 top-2.5 h-4 w-4 text-gray-400" />
//               <input
//                 type="text"
//                 placeholder="Search products..."
//                 value={searchQuery}
//                 onChange={(e) => setSearchQuery(e.target.value)}
//                 className="w-full bg-[#111827] border border-white/10 rounded-xl py-2 pl-10 pr-4 text-sm text-white placeholder-gray-400 focus:outline-none focus:border-indigo-500 transition-colors"
//               />
//             </div>
//           </GlassCard>

//           <GlassCard className="flex-1 overflow-hidden border-white/5 bg-white/[0.01] max-h-[600px] flex flex-col">
//             <div className="p-4 border-b border-white/5 font-semibold text-white text-sm">
//               Menu Products ({filteredProducts.length})
//             </div>
            
//             <div className="overflow-y-auto divide-y divide-white/5 custom-scrollbar">
//               {isLoadingProducts ? (
//                 [...Array(6)].map((_, i) => (
//                   <div key={i} className="p-4 animate-pulse bg-white/5 h-16" />
//                 ))
//               ) : filteredProducts.length > 0 ? (
//                 filteredProducts.map((p) => {
//                   const isSelected = selectedProduct?._id === p._id;
//                   return (
//                     <button
//                       key={p._id}
//                       onClick={() => selectProduct(p)}
//                       className={`w-full flex items-center justify-between p-4 transition-all text-left group ${
//                         isSelected 
//                           ? 'bg-indigo-500/10 text-white font-medium border-l-4 border-indigo-500' 
//                           : 'text-gray-400 hover:bg-white/5 hover:text-gray-200'
//                       }`}
//                     >
//                       <div className="flex items-center gap-3">
//                         {p.image?.url ? (
//                           <img src={p.image.url} alt={p.name} className="w-10 h-10 rounded-lg object-cover border border-white/10" />
//                         ) : (
//                           <div className="w-10 h-10 rounded-lg bg-white/5 flex items-center justify-center"><BookOpen className="w-5 h-5" /></div>
//                         )}
//                         <div>
//                           <p className={`text-sm ${isSelected ? 'text-white' : 'text-gray-300'}`}>{p.name}</p>
//                           <p className="text-xs text-gray-500 mt-0.5">₨ {p.price}</p>
//                         </div>
//                       </div>
//                       <ChevronRight className={`w-4 h-4 text-gray-500 transition-transform ${isSelected ? 'translate-x-1 text-indigo-400' : 'group-hover:translate-x-1'}`} />
//                     </button>
//                   );
//                 })
//               ) : (
//                 <div className="p-8 text-center text-gray-500 text-sm">No products found</div>
//               )}
//             </div>
//           </GlassCard>
//         </div>

//         {/* Right Pane - Recipe Builder */}
//         <div className="lg:col-span-8">
//           {selectedProduct ? (
//             <GlassCard className="p-6 border-white/5 bg-white/[0.02] flex flex-col gap-6 min-h-[500px]">
//               {/* Product Profile */}
//               <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 pb-6 border-b border-white/5">
//                 <div className="flex items-center gap-4">
//                   {selectedProduct.image?.url ? (
//                     <img src={selectedProduct.image.url} alt={selectedProduct.name} className="w-16 h-16 rounded-xl object-cover border border-white/10" />
//                   ) : (
//                     <div className="w-16 h-16 rounded-xl bg-white/5 flex items-center justify-center"><BookOpen className="w-8 h-8 text-indigo-400" /></div>
//                   )}
//                   <div>
//                     <h2 className="text-xl font-bold text-white">{selectedProduct.name}</h2>
//                     <p className="text-sm text-gray-400 mt-1 line-clamp-1">{selectedProduct.description}</p>
//                   </div>
//                 </div>
//                 <div className="flex gap-2">
//                   {recipe && (
//                     <button
//                       onClick={handleDeleteRecipe}
//                       disabled={isSaving}
//                       className="flex items-center px-3 py-2 bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/20 text-rose-400 hover:text-rose-300 rounded-xl text-xs font-semibold transition-colors disabled:opacity-50"
//                     >
//                       <Trash2 className="w-4 h-4 mr-1.5" /> Delete Recipe
//                     </button>
//                   )}
//                   <button
//                     onClick={handleSaveRecipe}
//                     disabled={isSaving}
//                     className="flex items-center px-4 py-2 bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-400 hover:to-purple-500 text-white rounded-xl text-xs font-semibold shadow-lg transition-all duration-200 disabled:opacity-50"
//                   >
//                     <Save className="w-4 h-4 mr-1.5" /> {isSaving ? 'Saving...' : 'Save Recipe'}
//                   </button>
//                 </div>
//               </div>

//               {/* Recipe rows */}
//               {isLoadingRecipe ? (
//                 <div className="flex-1 flex flex-col items-center justify-center py-20 text-gray-400 gap-2">
//                   <RefreshCw className="w-8 h-8 animate-spin text-indigo-400" />
//                   <span>Loading recipe data...</span>
//                 </div>
//               ) : (
//                 <div className="flex-1 flex flex-col gap-4">
//                   <div className="flex justify-between items-center">
//                     <h3 className="text-sm font-semibold text-white uppercase tracking-wider">Ingredients List</h3>
//                     <button
//                       onClick={addIngredientRow}
//                       className="flex items-center px-3 py-1.5 bg-indigo-500/10 hover:bg-indigo-500/20 text-indigo-400 hover:text-indigo-300 rounded-xl text-xs font-semibold transition-colors"
//                     >
//                       <Plus className="w-3.5 h-3.5 mr-1" /> Add Ingredient
//                     </button>
//                   </div>

//                   {recipeIngredients.length > 0 ? (
//                     <div className="space-y-3">
//                       {recipeIngredients.map((row, index) => {
//                         const rowItemId = typeof row.inventoryItemId === 'string' 
//                           ? row.inventoryItemId 
//                           : (row.inventoryItemId as IInventoryItem)?._id;

//                         return (
//                           <div key={index} className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 p-4 bg-white/5 rounded-xl border border-white/5 relative group/row animate-in fade-in duration-300">
//                             {/* Ingredient selection */}
//                             <div className="flex-1">
//                               <label className="block text-xxs font-semibold text-gray-500 uppercase tracking-wider mb-1.5">Ingredient</label>
//                               <select
//                                 value={rowItemId}
//                                 onChange={(e) => updateIngredientRow(index, 'inventoryItemId', e.target.value)}
//                                 className="w-full bg-[#111827] border border-white/10 rounded-xl py-2 px-3 text-sm text-white focus:outline-none focus:border-indigo-500 transition-colors h-[40px]"
//                               >
//                                 {inventoryItems.map((inv) => (
//                                   <option key={inv._id} value={inv._id}>
//                                     {inv.name} (Storage: {inv.unit})
//                                   </option>
//                                 ))}
//                               </select>
//                             </div>

//                             {/* Quantity */}
//                             <div className="w-full sm:w-32">
//                               <label className="block text-xxs font-semibold text-gray-500 uppercase tracking-wider mb-1.5">Required Qty</label>
//                               <input
//                                 type="number"
//                                 step="0.001"
//                                 value={row.quantityRequired.toString()}
//                                 onChange={(e) => updateIngredientRow(index, 'quantityRequired', parseFloat(e.target.value) || 0)}
//                                 className="w-full bg-[#111827] border border-white/10 rounded-xl py-2 px-3 text-sm text-white focus:outline-none focus:border-indigo-500 transition-colors h-[40px] font-mono"
//                                 placeholder="0.00"
//                               />
//                             </div>

//                             {/* Unit display */}
//                             <div className="w-full sm:w-20">
//                               <label className="block text-xxs font-semibold text-gray-500 uppercase tracking-wider mb-1.5">Unit</label>
//                               <div className="w-full bg-white/5 border border-white/5 rounded-xl py-2 px-3 text-sm text-gray-400 h-[40px] flex items-center justify-center font-medium">
//                                 {row.unit}
//                               </div>
//                             </div>

//                             {/* Delete button */}
//                             <div className="flex items-end justify-end sm:pt-6">
//                               <button
//                                 onClick={() => removeIngredientRow(index)}
//                                 className="p-2.5 bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 hover:text-rose-300 rounded-xl transition-colors"
//                               >
//                                 <X className="w-4 h-4" />
//                               </button>
//                             </div>
//                           </div>
//                         );
//                       })}
//                     </div>
//                   ) : (
//                     <div className="flex-1 border-2 border-dashed border-white/10 rounded-2xl flex flex-col items-center justify-center p-12 text-center text-gray-400 gap-3">
//                       <HelpCircle className="w-12 h-12 text-gray-500" />
//                       <div>
//                         <p className="font-semibold text-white">No Recipe Defined Yet</p>
//                         <p className="text-xs text-gray-500 mt-1 max-w-sm">
//                           Define which ingredients and quantities are required to prepare this product. Without a recipe, checkout availability will remain undefined.
//                         </p>
//                       </div>
//                       <button
//                         onClick={addIngredientRow}
//                         className="mt-2 flex items-center px-4 py-2 bg-indigo-500 hover:bg-indigo-400 text-white rounded-xl text-xs font-semibold shadow-lg transition-all duration-200"
//                       >
//                         <Plus className="w-4 h-4 mr-1.5" /> Add First Ingredient
//                       </button>
//                     </div>
//                   )}
//                 </div>
//               )}
//             </GlassCard>
//           ) : (
//             <GlassCard className="h-full border-white/5 bg-white/[0.01] flex flex-col items-center justify-center p-12 text-center min-h-[500px] text-gray-400 gap-4">
//               <div className="w-16 h-16 rounded-2xl bg-indigo-500/10 flex items-center justify-center text-indigo-400 border border-indigo-500/20 shadow-[0_0_20px_rgba(99,102,241,0.2)]">
//                 <BookOpen className="w-8 h-8" />
//               </div>
//               <div>
//                 <h3 className="text-lg font-bold text-white">Select a Product</h3>
//                 <p className="text-xs text-gray-500 mt-1 max-w-sm">
//                   Choose a product from the left menu to view, define, or update its recipe ingredients list.
//                 </p>
//               </div>
//             </GlassCard>
//           )}
//         </div>
//       </div>
//     </div>
//   );
// };
// export default RecipesView;



// note: test code 

// import React, { useState, useEffect } from 'react';
// import { Search, Save, Trash2, Plus, X, BookOpen, ChevronRight, HelpCircle, RefreshCw } from 'lucide-react';
// import { GlassCard } from '../components/ui/Cards';
// import { Alert } from '../components/Alert';
// import { IMenuItem, IInventoryItem, IRecipe, IRecipeIngredient } from '../types';
// import { menuService } from '../services/menuService';
// import inventoryService from '../services/inventoryService';
// import recipeService from '../services/recipeService';
// import toast from 'react-hot-toast';

// export const RecipesView = () => {
//   const [products, setProducts] = useState<IMenuItem[]>([]);
//   const [inventoryItems, setInventoryItems] = useState<IInventoryItem[]>([]);
//   const [selectedProduct, setSelectedProduct] = useState<IMenuItem | null>(null);
  
//   // Recipe states
//   const [recipe, setRecipe] = useState<IRecipe | null>(null);
//   const [recipeIngredients, setRecipeIngredients] = useState<IRecipeIngredient[]>([]);

//   // UI States
//   const [isLoadingProducts, setIsLoadingProducts] = useState(true);
//   const [isLoadingRecipe, setIsLoadingRecipe] = useState(false);
//   const [isSaving, setIsSaving] = useState(false);
//   const [searchQuery, setSearchQuery] = useState('');
//   const [error, setError] = useState<string | null>(null);

//   useEffect(() => {
//     const initLoad = async () => {
//       try {
//         setIsLoadingProducts(true);
//         const [prodList, invList] = await Promise.all([
//           menuService.getAllMenuItems(),
//           inventoryService.getInventoryItems()
//         ]);
//         setProducts(prodList);
//         setInventoryItems(invList);
//       } catch (err: any) {
//         console.error(err);
//         setError(err?.response?.data?.message || 'Failed to load menu items or inventory');
//       } finally {
//         setIsLoadingProducts(false);
//       }
//     };
//     initLoad();
//   }, []);

//   const selectProduct = async (product: IMenuItem) => {
//     setSelectedProduct(product);
//     setRecipe(null);
//     setRecipeIngredients([]);
//     setError(null);
    
//     try {
//       setIsLoadingRecipe(true);
//       const data = await recipeService.getRecipe(product._id);
//       if (data) {
//         setRecipe(data);
//         setRecipeIngredients(data.ingredients);
//       } else {
//         // No recipe yet, start with empty ingredients
//         setRecipeIngredients([]);
//       }
//     } catch (err: any) {
//       console.error(err);
//       toast.error(err?.response?.data?.message || 'Failed to fetch recipe details');
//     } finally {
//       setIsLoadingRecipe(false);
//     }
//   };

//   const addIngredientRow = () => {
//     if (inventoryItems.length === 0) {
//       toast.error('No inventory items available. Create ingredients first!');
//       return;
//     }
//     const defaultItem = inventoryItems[0];
//     setRecipeIngredients([
//       ...recipeIngredients,
//       {
//         inventoryItemId: defaultItem._id,
//         quantityRequired: 1,
//         unit: defaultItem.unit
//       }
//     ]);
//   };

//   const updateIngredientRow = (index: number, field: keyof IRecipeIngredient, value: any) => {
//     const updated = [...recipeIngredients];
    
//     if (field === 'inventoryItemId') {
//       const selectedInv = inventoryItems.find(item => item._id === value);
//       updated[index] = {
//         ...updated[index],
//         inventoryItemId: value,
//         unit: selectedInv ? selectedInv.unit : updated[index].unit
//       };
//     } else {
//       updated[index] = {
//         ...updated[index],
//         [field]: value
//       };
//     }
    
//     setRecipeIngredients(updated);
//   };

//   const removeIngredientRow = (index: number) => {
//     setRecipeIngredients(recipeIngredients.filter((_, idx) => idx !== index));
//   };

//   const handleSaveRecipe = async () => {
//     if (!selectedProduct) return;

//     // Validate rows
//     if (recipeIngredients.length === 0) {
//       toast.error('Please add at least one ingredient');
//       return;
//     }

//     // Check duplicate ingredients
//     const ids = recipeIngredients.map(r => typeof r.inventoryItemId === 'string' ? r.inventoryItemId : (r.inventoryItemId as IInventoryItem)._id);
//     if (new Set(ids).size !== ids.length) {
//       toast.error('Duplicate ingredients found. Please combine quantities.');
//       return;
//     }

//     for (const row of recipeIngredients) {
//       if (row.quantityRequired <= 0) {
//         toast.error('Ingredient quantity must be positive');
//         return;
//       }
//     }

//     try {
//       setIsSaving(true);
//       // Normalize: if inventoryItemId came back as a populated object, extract its _id string
//       const normalizedIngredients = recipeIngredients.map(row => ({
//         inventoryItemId: typeof row.inventoryItemId === 'string'
//           ? row.inventoryItemId
//           : (row.inventoryItemId as IInventoryItem)._id,
//         quantityRequired: row.quantityRequired,
//         isOptional: row.isOptional,
//       }));
//       const saved = await recipeService.upsertRecipe(selectedProduct._id, normalizedIngredients as any);
//       setRecipe(saved);
//       toast.success(`Recipe for ${selectedProduct.name} saved successfully!`);
//     } catch (err: any) {
//       toast.error(err?.response?.data?.message || 'Failed to save recipe');
//     } finally {
//       setIsSaving(false);
//     }
//   };

//   const handleDeleteRecipe = async () => {
//     if (!selectedProduct || !recipe) return;

//     if (!window.confirm(`Are you sure you want to delete the recipe for ${selectedProduct.name}?`)) {
//       return;
//     }

//     try {
//       setIsSaving(true);
//       await recipeService.deleteRecipe(selectedProduct._id);
//       setRecipe(null);
//       setRecipeIngredients([]);
//       toast.success(`Recipe for ${selectedProduct.name} deleted`);
//     } catch (err: any) {
//       toast.error(err?.response?.data?.message || 'Failed to delete recipe');
//     } finally {
//       setIsSaving(false);
//     }
//   };

//   const filteredProducts = products.filter(p =>
//     p.name.toLowerCase().includes(searchQuery.toLowerCase())
//   );

//   return (
//     <div className="space-y-6 animate-in fade-in duration-500">
//       {/* Header */}
//       <div>
//         <h1 className="text-3xl font-bold text-white tracking-tight">Recipe Builder</h1>
//         <p className="text-sm text-gray-400 mt-1 flex items-center gap-2">
//           <span className="inline-block w-2 h-2 bg-indigo-500 rounded-full animate-pulse" />
//           Assign inventory ingredients to menu products to compute availability cache.
//         </p>
//       </div>

//       {error && <Alert type="error" message={error} />}

//       <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
//         {/* Left Pane - Products List */}
//         <div className="lg:col-span-4 flex flex-col gap-4">
//           <GlassCard className="p-4 border-white/5 bg-white/[0.02]">
//             <div className="relative">
//               <Search className="absolute left-3 top-2.5 h-4 w-4 text-gray-400" />
//               <input
//                 type="text"
//                 placeholder="Search products..."
//                 value={searchQuery}
//                 onChange={(e) => setSearchQuery(e.target.value)}
//                 className="w-full bg-[#111827] border border-white/10 rounded-xl py-2 pl-10 pr-4 text-sm text-white placeholder-gray-400 focus:outline-none focus:border-indigo-500 transition-colors"
//               />
//             </div>
//           </GlassCard>

//           <GlassCard className="flex-1 overflow-hidden border-white/5 bg-white/[0.01] max-h-[600px] flex flex-col">
//             <div className="p-4 border-b border-white/5 font-semibold text-white text-sm">
//               Menu Products ({filteredProducts.length})
//             </div>
            
//             <div className="overflow-y-auto divide-y divide-white/5 custom-scrollbar">
//               {isLoadingProducts ? (
//                 [...Array(6)].map((_, i) => (
//                   <div key={i} className="p-4 animate-pulse bg-white/5 h-16" />
//                 ))
//               ) : filteredProducts.length > 0 ? (
//                 filteredProducts.map((p) => {
//                   const isSelected = selectedProduct?._id === p._id;
//                   return (
//                     <button
//                       key={p._id}
//                       onClick={() => selectProduct(p)}
//                       className={`w-full flex items-center justify-between p-4 transition-all text-left group ${
//                         isSelected 
//                           ? 'bg-indigo-500/10 text-white font-medium border-l-4 border-indigo-500' 
//                           : 'text-gray-400 hover:bg-white/5 hover:text-gray-200'
//                       }`}
//                     >
//                       <div className="flex items-center gap-3">
//                         {p.image?.url ? (
//                           <img src={p.image.url} alt={p.name} className="w-10 h-10 rounded-lg object-cover border border-white/10" />
//                         ) : (
//                           <div className="w-10 h-10 rounded-lg bg-white/5 flex items-center justify-center"><BookOpen className="w-5 h-5" /></div>
//                         )}
//                         <div>
//                           <p className={`text-sm ${isSelected ? 'text-white' : 'text-gray-300'}`}>{p.name}</p>
//                           <p className="text-xs text-gray-500 mt-0.5">₨ {p.price}</p>
//                         </div>
//                       </div>
//                       <ChevronRight className={`w-4 h-4 text-gray-500 transition-transform ${isSelected ? 'translate-x-1 text-indigo-400' : 'group-hover:translate-x-1'}`} />
//                     </button>
//                   );
//                 })
//               ) : (
//                 <div className="p-8 text-center text-gray-500 text-sm">No products found</div>
//               )}
//             </div>
//           </GlassCard>
//         </div>

//         {/* Right Pane - Recipe Builder */}
//         <div className="lg:col-span-8">
//           {selectedProduct ? (
//             <GlassCard className="p-6 border-white/5 bg-white/[0.02] flex flex-col gap-6 min-h-[500px]">
//               {/* Product Profile */}
//               <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 pb-6 border-b border-white/5">
//                 <div className="flex items-center gap-4">
//                   {selectedProduct.image?.url ? (
//                     <img src={selectedProduct.image.url} alt={selectedProduct.name} className="w-16 h-16 rounded-xl object-cover border border-white/10" />
//                   ) : (
//                     <div className="w-16 h-16 rounded-xl bg-white/5 flex items-center justify-center"><BookOpen className="w-8 h-8 text-indigo-400" /></div>
//                   )}
//                   <div>
//                     <h2 className="text-xl font-bold text-white">{selectedProduct.name}</h2>
//                     <p className="text-sm text-gray-400 mt-1 line-clamp-1">{selectedProduct.description}</p>
//                   </div>
//                 </div>
//                 <div className="flex gap-2">
//                   {recipe && (
//                     <button
//                       onClick={handleDeleteRecipe}
//                       disabled={isSaving}
//                       className="flex items-center px-3 py-2 bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/20 text-rose-400 hover:text-rose-300 rounded-xl text-xs font-semibold transition-colors disabled:opacity-50"
//                     >
//                       <Trash2 className="w-4 h-4 mr-1.5" /> Delete Recipe
//                     </button>
//                   )}
//                   <button
//                     onClick={handleSaveRecipe}
//                     disabled={isSaving}
//                     className="flex items-center px-4 py-2 bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-400 hover:to-purple-500 text-white rounded-xl text-xs font-semibold shadow-lg transition-all duration-200 disabled:opacity-50"
//                   >
//                     <Save className="w-4 h-4 mr-1.5" /> {isSaving ? 'Saving...' : 'Save Recipe'}
//                   </button>
//                 </div>
//               </div>

//               {/* Recipe rows */}
//               {isLoadingRecipe ? (
//                 <div className="flex-1 flex flex-col items-center justify-center py-20 text-gray-400 gap-2">
//                   <RefreshCw className="w-8 h-8 animate-spin text-indigo-400" />
//                   <span>Loading recipe data...</span>
//                 </div>
//               ) : (
//                 <div className="flex-1 flex flex-col gap-4">
//                   <div className="flex justify-between items-center">
//                     <h3 className="text-sm font-semibold text-white uppercase tracking-wider">Ingredients List</h3>
//                     <button
//                       onClick={addIngredientRow}
//                       className="flex items-center px-3 py-1.5 bg-indigo-500/10 hover:bg-indigo-500/20 text-indigo-400 hover:text-indigo-300 rounded-xl text-xs font-semibold transition-colors"
//                     >
//                       <Plus className="w-3.5 h-3.5 mr-1" /> Add Ingredient
//                     </button>
//                   </div>

//                   {recipeIngredients.length > 0 ? (
//                     <div className="space-y-3">
//                       {recipeIngredients.map((row, index) => {
//                         const rowItemId = typeof row.inventoryItemId === 'string' 
//                           ? row.inventoryItemId 
//                           : (row.inventoryItemId as IInventoryItem)?._id;

//                         // FIX: Match the active item against inventory items list to accurately retrieve unit fallback
//                         const currentInventoryItem = inventoryItems.find(item => item._id === rowItemId);
//                         const displayUnit = row.unit || currentInventoryItem?.unit || '—';

//                         return (
//                           <div key={index} className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 p-4 bg-white/5 rounded-xl border border-white/5 relative group/row animate-in fade-in duration-300">
//                             {/* Ingredient selection */}
//                             <div className="flex-1">
//                               <label className="block text-xxs font-semibold text-gray-500 uppercase tracking-wider mb-1.5">Ingredient</label>
//                               <select
//                                 value={rowItemId}
//                                 onChange={(e) => updateIngredientRow(index, 'inventoryItemId', e.target.value)}
//                                 className="w-full bg-[#111827] border border-white/10 rounded-xl py-2 px-3 text-sm text-white focus:outline-none focus:border-indigo-500 transition-colors h-[40px]"
//                               >
//                                 {inventoryItems.map((inv) => (
//                                   <option key={inv._id} value={inv._id}>
//                                     {inv.name} (Storage: {inv.unit})
//                                   </option>
//                                 ))}
//                               </select>
//                             </div>

//                             {/* Quantity */}
//                             <div className="w-full sm:w-32">
//                               <label className="block text-xxs font-semibold text-gray-500 uppercase tracking-wider mb-1.5">Required Qty</label>
//                               <input
//                                 type="number"
//                                 step="0.001"
//                                 value={row.quantityRequired.toString()}
//                                 onChange={(e) => updateIngredientRow(index, 'quantityRequired', parseFloat(e.target.value) || 0)}
//                                 className="w-full bg-[#111827] border border-white/10 rounded-xl py-2 px-3 text-sm text-white focus:outline-none focus:border-indigo-500 transition-colors h-[40px] font-mono"
//                                 placeholder="0.00"
//                               />
//                             </div>

//                             {/* Unit display */}
//                             <div className="w-full sm:w-20">
//                               <label className="block text-xxs font-semibold text-gray-500 uppercase tracking-wider mb-1.5">Unit</label>
//                               <div className="w-full bg-white/5 border border-white/5 rounded-xl py-2 px-3 text-sm text-gray-400 h-[40px] flex items-center justify-center font-medium">
//                                 {displayUnit}
//                               </div>
//                             </div>

//                             {/* Delete button */}
//                             <div className="flex items-end justify-end sm:pt-6">
//                               <button
//                                 onClick={() => removeIngredientRow(index)}
//                                 className="p-2.5 bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 hover:text-rose-300 rounded-xl transition-colors"
//                               >
//                                 <X className="w-4 h-4" />
//                               </button>
//                             </div>
//                           </div>
//                         );
//                       })}
//                     </div>
//                   ) : (
//                     <div className="flex-1 border-2 border-dashed border-white/10 rounded-2xl flex flex-col items-center justify-center p-12 text-center text-gray-400 gap-3">
//                       <HelpCircle className="w-12 h-12 text-gray-500" />
//                       <div>
//                         <p className="font-semibold text-white">No Recipe Defined Yet</p>
//                         <p className="text-xs text-gray-500 mt-1 max-w-sm">
//                           Define which ingredients and quantities are required to prepare this product. Without a recipe, checkout availability will remain undefined.
//                         </p>
//                       </div>
//                       <button
//                         onClick={addIngredientRow}
//                         className="mt-2 flex items-center px-4 py-2 bg-indigo-500 hover:bg-indigo-400 text-white rounded-xl text-xs font-semibold shadow-lg transition-all duration-200"
//                       >
//                         <Plus className="w-4 h-4 mr-1.5" /> Add First Ingredient
//                       </button>
//                     </div>
//                   )}
//                 </div>
//               )}
//             </GlassCard>
//           ) : (
//             <GlassCard className="h-full border-white/5 bg-white/[0.01] flex flex-col items-center justify-center p-12 text-center min-h-[500px] text-gray-400 gap-4">
//               <div className="w-16 h-16 rounded-2xl bg-indigo-500/10 flex items-center justify-center text-indigo-400 border border-indigo-500/20 shadow-[0_0_20px_rgba(99,102,241,0.2)]">
//                 <BookOpen className="w-8 h-8" />
//               </div>
//               <div>
//                 <h3 className="text-lg font-bold text-white">Select a Product</h3>
//                 <p className="text-xs text-gray-500 mt-1 max-w-sm">
//                   Choose a product from the left menu to view, define, or update its recipe ingredients list.
//                 </p>
//               </div>
//             </GlassCard>
//           )}
//         </div>
//       </div>
//     </div>
//   );
// };
// export default RecipesView;


import React, { useState, useEffect } from 'react';
import { Search, Save, Trash2, Plus, X, BookOpen, ChevronRight, HelpCircle, RefreshCw } from 'lucide-react';
import { GlassCard } from '../components/ui/Cards';
import { Alert } from '../components/Alert';
import { IMenuItem, IInventoryItem, IRecipe, IRecipeIngredient } from '../types';
import { menuService } from '../services/menuService';
import inventoryService from '../services/inventoryService';
import recipeService from '../services/recipeService';
import toast from 'react-hot-toast';

export const RecipesView = () => {
  const [products, setProducts] = useState<IMenuItem[]>([]);
  const [inventoryItems, setInventoryItems] = useState<IInventoryItem[]>([]);
  const [selectedProduct, setSelectedProduct] = useState<IMenuItem | null>(null);
  
  // Recipe states
  const [recipe, setRecipe] = useState<IRecipe | null>(null);
  const [recipeIngredients, setRecipeIngredients] = useState<IRecipeIngredient[]>([]);

  // UI States
  const [isLoadingProducts, setIsLoadingProducts] = useState(true);
  const [isLoadingRecipe, setIsLoadingRecipe] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const initLoad = async () => {
      try {
        setIsLoadingProducts(true);
        const [prodList, invList] = await Promise.all([
          menuService.getAllMenuItems(),
          inventoryService.getInventoryItems()
        ]);
        setProducts(prodList);
        setInventoryItems(invList);
      } catch (err: any) {
        console.error(err);
        setError(err?.response?.data?.message || 'Failed to load menu items or inventory');
      } finally {
        setIsLoadingProducts(false);
      }
    };
    initLoad();
  }, []);

  const selectProduct = async (product: IMenuItem) => {
    setSelectedProduct(product);
    setRecipe(null);
    setRecipeIngredients([]);
    setError(null);
    
    try {
      setIsLoadingRecipe(true);
      const data = await recipeService.getRecipe(product._id);
      if (data) {
        setRecipe(data);
        setRecipeIngredients(data.ingredients);
      } else {
        // No recipe yet, start with empty ingredients
        setRecipeIngredients([]);
      }
    } catch (err: any) {
      console.error(err);
      toast.error(err?.response?.data?.message || 'Failed to fetch recipe details');
    } finally {
      setIsLoadingRecipe(false);
    }
  };

  const addIngredientRow = () => {
    if (inventoryItems.length === 0) {
      toast.error('No inventory items available. Create ingredients first!');
      return;
    }
    const defaultItem = inventoryItems[0];
    setRecipeIngredients([
      ...recipeIngredients,
      {
        inventoryItemId: defaultItem._id,
        quantityRequired: 1,
        unit: defaultItem.unit
      }
    ]);
  };

  const updateIngredientRow = (index: number, field: keyof IRecipeIngredient, value: any) => {
    const updated = [...recipeIngredients];
    
    if (field === 'inventoryItemId') {
      const selectedInv = inventoryItems.find(item => item._id === value);
      updated[index] = {
        ...updated[index],
        inventoryItemId: value,
        unit: selectedInv ? selectedInv.unit : updated[index].unit
      };
    } else {
      updated[index] = {
        ...updated[index],
        [field]: value
      };
    }
    
    setRecipeIngredients(updated);
  };

  const removeIngredientRow = (index: number) => {
    setRecipeIngredients(recipeIngredients.filter((_, idx) => idx !== index));
  };

  const handleSaveRecipe = async () => {
    if (!selectedProduct) return;

    // Validate rows
    if (recipeIngredients.length === 0) {
      toast.error('Please add at least one ingredient');
      return;
    }

    // Check duplicate ingredients
    const ids = recipeIngredients.map(r => typeof r.inventoryItemId === 'string' ? r.inventoryItemId : (r.inventoryItemId as IInventoryItem)._id);
    if (new Set(ids).size !== ids.length) {
      toast.error('Duplicate ingredients found. Please combine quantities.');
      return;
    }

    for (const row of recipeIngredients) {
      if (row.quantityRequired <= 0) {
        toast.error('Ingredient quantity must be positive');
        return;
      }
    }

    try {
      setIsSaving(true);
      // Normalize: if inventoryItemId came back as a populated object, extract its _id string
      // Note: 'isOptional' has been removed to resolve the TypeScript compilation error
      const normalizedIngredients = recipeIngredients.map(row => ({
        inventoryItemId: typeof row.inventoryItemId === 'string'
          ? row.inventoryItemId
          : (row.inventoryItemId as IInventoryItem)._id,
        quantityRequired: row.quantityRequired,
      }));
      const saved = await recipeService.upsertRecipe(selectedProduct._id, normalizedIngredients as any);
      setRecipe(saved);
      toast.success(`Recipe for ${selectedProduct.name} saved successfully!`);
    } catch (err: any) {
      toast.error(err?.response?.data?.message || 'Failed to save recipe');
    } finally {
      setIsSaving(false);
    }
  };

  const handleDeleteRecipe = async () => {
    if (!selectedProduct || !recipe) return;

    if (!window.confirm(`Are you sure you want to delete the recipe for ${selectedProduct.name}?`)) {
      return;
    }

    try {
      setIsSaving(true);
      await recipeService.deleteRecipe(selectedProduct._id);
      setRecipe(null);
      setRecipeIngredients([]);
      toast.success(`Recipe for ${selectedProduct.name} deleted`);
    } catch (err: any) {
      toast.error(err?.response?.data?.message || 'Failed to delete recipe');
    } finally {
      setIsSaving(false);
    }
  };

  const filteredProducts = products.filter(p =>
    p.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-white tracking-tight">Recipe Builder</h1>
        <p className="text-sm text-gray-400 mt-1 flex items-center gap-2">
          <span className="inline-block w-2 h-2 bg-indigo-500 rounded-full animate-pulse" />
          Assign inventory ingredients to menu products to compute availability cache.
        </p>
      </div>

      {error && <Alert type="error" message={error} />}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Pane - Products List */}
        <div className="lg:col-span-4 flex flex-col gap-4">
          <GlassCard className="p-4 border-white/5 bg-white/[0.02]">
            <div className="relative">
              <Search className="absolute left-3 top-2.5 h-4 w-4 text-gray-400" />
              <input
                type="text"
                placeholder="Search products..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-[#111827] border border-white/10 rounded-xl py-2 pl-10 pr-4 text-sm text-white placeholder-gray-400 focus:outline-none focus:border-indigo-500 transition-colors"
              />
            </div>
          </GlassCard>

          <GlassCard className="flex-1 overflow-hidden border-white/5 bg-white/[0.01] max-h-[600px] flex flex-col">
            <div className="p-4 border-b border-white/5 font-semibold text-white text-sm">
              Menu Products ({filteredProducts.length})
            </div>
            
            <div className="overflow-y-auto divide-y divide-white/5 custom-scrollbar">
              {isLoadingProducts ? (
                [...Array(6)].map((_, i) => (
                  <div key={i} className="p-4 animate-pulse bg-white/5 h-16" />
                ))
              ) : filteredProducts.length > 0 ? (
                filteredProducts.map((p) => {
                  const isSelected = selectedProduct?._id === p._id;
                  return (
                    <button
                      key={p._id}
                      onClick={() => selectProduct(p)}
                      className={`w-full flex items-center justify-between p-4 transition-all text-left group ${
                        isSelected 
                          ? 'bg-indigo-500/10 text-white font-medium border-l-4 border-indigo-500' 
                          : 'text-gray-400 hover:bg-white/5 hover:text-gray-200'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        {p.image?.url ? (
                          <img src={p.image.url} alt={p.name} className="w-10 h-10 rounded-lg object-cover border border-white/10" />
                        ) : (
                          <div className="w-10 h-10 rounded-lg bg-white/5 flex items-center justify-center"><BookOpen className="w-5 h-5" /></div>
                        )}
                        <div>
                          <p className={`text-sm ${isSelected ? 'text-white' : 'text-gray-300'}`}>{p.name}</p>
                          <p className="text-xs text-gray-500 mt-0.5">₨ {p.price}</p>
                        </div>
                      </div>
                      <ChevronRight className={`w-4 h-4 text-gray-500 transition-transform ${isSelected ? 'translate-x-1 text-indigo-400' : 'group-hover:translate-x-1'}`} />
                    </button>
                  );
                })
              ) : (
                <div className="p-8 text-center text-gray-500 text-sm">No products found</div>
              )}
            </div>
          </GlassCard>
        </div>

        {/* Right Pane - Recipe Builder */}
        <div className="lg:col-span-8">
          {selectedProduct ? (
            <GlassCard className="p-6 border-white/5 bg-white/[0.02] flex flex-col gap-6 min-h-[500px]">
              {/* Product Profile */}
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 pb-6 border-b border-white/5">
                <div className="flex items-center gap-4">
                  {selectedProduct.image?.url ? (
                    <img src={selectedProduct.image.url} alt={selectedProduct.name} className="w-16 h-16 rounded-xl object-cover border border-white/10" />
                  ) : (
                    <div className="w-16 h-16 rounded-xl bg-white/5 flex items-center justify-center"><BookOpen className="w-8 h-8 text-indigo-400" /></div>
                  )}
                  <div>
                    <h2 className="text-xl font-bold text-white">{selectedProduct.name}</h2>
                    <p className="text-sm text-gray-400 mt-1 line-clamp-1">{selectedProduct.description}</p>
                  </div>
                </div>
                <div className="flex gap-2">
                  {recipe && (
                    <button
                      onClick={handleDeleteRecipe}
                      disabled={isSaving}
                      className="flex items-center px-3 py-2 bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/20 text-rose-400 hover:text-rose-300 rounded-xl text-xs font-semibold transition-colors disabled:opacity-50"
                    >
                      <Trash2 className="w-4 h-4 mr-1.5" /> Delete Recipe
                    </button>
                  )}
                  <button
                    onClick={handleSaveRecipe}
                    disabled={isSaving}
                    className="flex items-center px-4 py-2 bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-400 hover:to-purple-500 text-white rounded-xl text-xs font-semibold shadow-lg transition-all duration-200 disabled:opacity-50"
                  >
                    <Save className="w-4 h-4 mr-1.5" /> {isSaving ? 'Saving...' : 'Save Recipe'}
                  </button>
                </div>
              </div>

              {/* Recipe rows */}
              {isLoadingRecipe ? (
                <div className="flex-1 flex flex-col items-center justify-center py-20 text-gray-400 gap-2">
                  <RefreshCw className="w-8 h-8 animate-spin text-indigo-400" />
                  <span>Loading recipe data...</span>
                </div>
              ) : (
                <div className="flex-1 flex flex-col gap-4">
                  <div className="flex justify-between items-center">
                    <h3 className="text-sm font-semibold text-white uppercase tracking-wider">Ingredients List</h3>
                    <button
                      onClick={addIngredientRow}
                      className="flex items-center px-3 py-1.5 bg-indigo-500/10 hover:bg-indigo-500/20 text-indigo-400 hover:text-indigo-300 rounded-xl text-xs font-semibold transition-colors"
                    >
                      <Plus className="w-3.5 h-3.5 mr-1" /> Add Ingredient
                    </button>
                  </div>

                  {recipeIngredients.length > 0 ? (
                    <div className="space-y-3">
                      {recipeIngredients.map((row, index) => {
                        const rowItemId = typeof row.inventoryItemId === 'string' 
                          ? row.inventoryItemId 
                          : (row.inventoryItemId as IInventoryItem)?._id;

                        // Match active item against inventory items list to accurately retrieve unit fallback dynamically
                        const currentInventoryItem = inventoryItems.find(item => item._id === rowItemId);
                        const displayUnit = row.unit || currentInventoryItem?.unit || '—';

                        return (
                          <div key={index} className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 p-4 bg-white/5 rounded-xl border border-white/5 relative group/row animate-in fade-in duration-300">
                            {/* Ingredient selection */}
                            <div className="flex-1">
                              <label className="block text-xxs font-semibold text-gray-500 uppercase tracking-wider mb-1.5">Ingredient</label>
                              <select
                                value={rowItemId}
                                onChange={(e) => updateIngredientRow(index, 'inventoryItemId', e.target.value)}
                                className="w-full bg-[#111827] border border-white/10 rounded-xl py-2 px-3 text-sm text-white focus:outline-none focus:border-indigo-500 transition-colors h-[40px]"
                              >
                                {inventoryItems.map((inv) => (
                                  <option key={inv._id} value={inv._id}>
                                    {inv.name} (Storage: {inv.unit})
                                  </option>
                                ))}
                              </select>
                            </div>

                            {/* Quantity */}
                            <div className="w-full sm:w-32">
                              <label className="block text-xxs font-semibold text-gray-500 uppercase tracking-wider mb-1.5">Required Qty</label>
                              <input
                                type="number"
                                step="0.001"
                                value={row.quantityRequired.toString()}
                                onChange={(e) => updateIngredientRow(index, 'quantityRequired', parseFloat(e.target.value) || 0)}
                                className="w-full bg-[#111827] border border-white/10 rounded-xl py-2 px-3 text-sm text-white focus:outline-none focus:border-indigo-500 transition-colors h-[40px] font-mono"
                                placeholder="0.00"
                              />
                            </div>

                            {/* Unit display */}
                            <div className="w-full sm:w-20">
                              <label className="block text-xxs font-semibold text-gray-500 uppercase tracking-wider mb-1.5">Unit</label>
                              <div className="w-full bg-white/5 border border-white/5 rounded-xl py-2 px-3 text-sm text-gray-400 h-[40px] flex items-center justify-center font-medium">
                                {displayUnit}
                              </div>
                            </div>

                            {/* Delete button */}
                            <div className="flex items-end justify-end sm:pt-6">
                              <button
                                onClick={() => removeIngredientRow(index)}
                                className="p-2.5 bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 hover:text-rose-300 rounded-xl transition-colors"
                              >
                                <X className="w-4 h-4" />
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  ) : (
                    <div className="flex-1 border-2 border-dashed border-white/10 rounded-2xl flex flex-col items-center justify-center p-12 text-center text-gray-400 gap-3">
                      <HelpCircle className="w-12 h-12 text-gray-500" />
                      <div>
                        <p className="font-semibold text-white">No Recipe Defined Yet</p>
                        <p className="text-xs text-gray-500 mt-1 max-w-sm">
                          Define which ingredients and quantities are required to prepare this product. Without a recipe, checkout availability will remain undefined.
                        </p>
                      </div>
                      <button
                        onClick={addIngredientRow}
                        className="mt-2 flex items-center px-4 py-2 bg-indigo-500 hover:bg-indigo-400 text-white rounded-xl text-xs font-semibold shadow-lg transition-all duration-200"
                      >
                        <Plus className="w-4 h-4 mr-1.5" /> Add First Ingredient
                      </button>
                    </div>
                  )}
                </div>
              )}
            </GlassCard>
          ) : (
            <GlassCard className="h-full border-white/5 bg-white/[0.01] flex flex-col items-center justify-center p-12 text-center min-h-[500px] text-gray-400 gap-4">
              <div className="w-16 h-16 rounded-2xl bg-indigo-500/10 flex items-center justify-center text-indigo-400 border border-indigo-500/20 shadow-[0_0_20px_rgba(99,102,241,0.2)]">
                <BookOpen className="w-8 h-8" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-white">Select a Product</h3>
                <p className="text-xs text-gray-500 mt-1 max-w-sm">
                  Choose a product from the left menu to view, define, or update its recipe ingredients list.
                </p>
              </div>
            </GlassCard>
          )}
        </div>
      </div>
    </div>
  );
};
export default RecipesView;