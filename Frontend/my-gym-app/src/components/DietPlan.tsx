import React, { useState, useEffect } from 'react';
import { dietPlanApi, trainerApi } from '../lib/api'; 
import { Button } from "../components/ui/button";
import { PlusCircle, Utensils, UserPlus, Info, CheckCircle2, AlertCircle } from 'lucide-react';
import { cn } from '../lib/utils';

interface DietPlanManagementProps {
  currentUserRole?: string;
  currentUserId?: string; 
}

const DietPlanManagement: React.FC<DietPlanManagementProps> = ({ currentUserRole, currentUserId }) => {
  const [activePlanId, setActivePlanId] = useState('');

  // Forms State
  const [planData, setPlanData] = useState({ id: '', name: '', description: '' });
  const [mealData, setMealData] = useState({ name: '', calories: 0, protein: 0, carbs: 0, fats: 0 });
  const [clientId, setClientId] = useState('');

  // Status & Data State
  const [message, setMessage] = useState<{ text: string, type: 'success' | 'error' } | null>(null);
  const [allPlans, setAllPlans] = useState<any[]>([]);
  const [clients, setClients] = useState<any[]>([]);

  const showMessage = (text: string, type: 'success' | 'error' = 'success') => {
    setMessage({ text, type });
    setTimeout(() => setMessage(null), 5000);
  };

  const fetchAllPlans = async () => {
    try {
      const data = await dietPlanApi.getAll();
      // Handle standard arrays or ASP.NET $values wrappers
      const planArray = Array.isArray(data) ? data : (data as any)?.$values || [];
      setAllPlans(planArray);
    } catch (error) {
      console.error("Failed to fetch plans", error);
    }
  };

  const fetchClients = async () => {
    if (!currentUserId) {
        console.warn("No currentUserId provided to DietPlanManagement");
        return; 
    }
    try {
      const data = await trainerApi.getClients(currentUserId);
      console.log("Current Clients State (Raw API):", data);

      // Handle standard arrays or ASP.NET $values wrappers
      let clientArray = [];
      if (Array.isArray(data)) {
        clientArray = data;
      } else if (data && (data as any).$values) {
        clientArray = (data as any).$values;
      }

      setClients(clientArray);
    } catch (error) {
      console.error("Failed to fetch trainer's clients", error);
    }
  };

  useEffect(() => {
    if (currentUserId) {
      fetchClients();
    }
    if (currentUserRole === 'Admin' || currentUserRole === 'ADMIN') {
      fetchAllPlans();
    }
  }, [currentUserRole, currentUserId]);

  const handleCreatePlan = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const created = await dietPlanApi.createPlan(planData);
      const newId = created.id || created.Id || planData.id;
      setActivePlanId(newId);
      showMessage(`Diet plan created successfully! Active Plan ID set to: ${newId}`);
      
      if (currentUserRole === 'Admin' || currentUserRole === 'ADMIN') fetchAllPlans();
      setPlanData({ id: '', name: '', description: '' }); 
    } catch (error: any) {
      showMessage(error.message || 'Failed to create plan.', 'error');
    }
  };

  const handleAddMeal = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activePlanId) {
      showMessage('Please provide a Target Plan ID first.', 'error');
      return;
    }
    try {
      await dietPlanApi.addMeal(activePlanId, mealData);
      showMessage(`Meal "${mealData.name}" successfully added to Plan ${activePlanId}!`);
      setMealData({ name: '', calories: 0, protein: 0, carbs: 0, fats: 0 }); 
    } catch (error: any) {
      showMessage(error.message || 'Failed to add meal.', 'error');
    }
  };

  const handleAssignClient = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activePlanId || !clientId) {
      showMessage('Please provide a Target Plan ID and select a Client.', 'error');
      return;
    }
    try {
      await dietPlanApi.assignToClient(activePlanId, clientId);
      showMessage(`Plan successfully assigned to Client!`);
      setClientId(''); 
    } catch (error: any) {
      showMessage(error.message || 'Failed to assign plan.', 'error');
    }
  };

  // Dark mode styles
  const inputClass = "w-full rounded-md border border-input bg-background px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all";
  const labelClass = "block text-sm font-medium text-muted-foreground mb-1";

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold font-heading text-foreground tracking-tight">Diet Plan Manager</h1>
          <p className="text-muted-foreground mt-1">Create plans, add nutritional meals, and assign them to clients.</p>
        </div>
      </div>

      {message && (
        <div className={cn(
          "p-4 rounded-lg flex items-center gap-3 border animate-in slide-in-from-top-2",
          message.type === 'success' ? "bg-green-500/10 border-green-500/20 text-green-500" : "bg-red-500/10 border-red-500/20 text-red-500"
        )}>
          {message.type === 'success' ? <CheckCircle2 className="h-5 w-5" /> : <AlertCircle className="h-5 w-5" />}
          <p className="font-medium">{message.text}</p>
        </div>
      )}

      {/* Global Plan ID Selector */}
      <div className="bg-primary/5 border border-primary/20 rounded-xl p-5 flex flex-col sm:flex-row sm:items-end gap-4">
        <div className="flex-1">
          <label className="block text-sm font-bold text-primary mb-1 flex items-center gap-2">
            <Info className="h-4 w-4" /> Active Target Plan ID
          </label>
          <input 
            type="text" 
            placeholder="e.g., plan-123 (Auto-fills when you create a new plan)"
            value={activePlanId} 
            onChange={e => setActivePlanId(e.target.value)}
            className={inputClass}
          />
        </div>
        <p className="text-sm text-muted-foreground pb-2 hidden sm:block">
          Meals added and clients assigned will apply to this ID.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* LEFT COLUMN: Create & Setup */}
        <div className="space-y-6">
          <div className="bg-card border border-border rounded-xl p-6 shadow-sm">
            <div className="flex items-center gap-2 mb-4">
              <PlusCircle className="h-5 w-5 text-primary" />
              <h2 className="text-xl font-semibold text-foreground">1. Create New Plan</h2>
            </div>
            <form onSubmit={handleCreatePlan} className="space-y-4">
              <div>
                <label className={labelClass}>Plan ID (Leave blank to auto-generate)</label>
                <input type="text" value={planData.id} onChange={e => setPlanData({...planData, id: e.target.value})} className={inputClass} placeholder="Optional custom ID" />
              </div>
              <div>
                <label className={labelClass}>Plan Name <span className="text-red-500">*</span></label>
                <input type="text" required value={planData.name} onChange={e => setPlanData({...planData, name: e.target.value})} className={inputClass} placeholder="e.g., Bulking Phase 1" />
              </div>
              <div>
                <label className={labelClass}>Description</label>
                <textarea 
                  value={planData.description} 
                  onChange={e => setPlanData({...planData, description: e.target.value})} 
                  className={cn(inputClass, "min-h-[80px] resize-y")} 
                  placeholder="Details about this diet..." 
                />
              </div>
              <Button type="submit" className="w-full">Create Diet Plan</Button>
            </form>
          </div>
        </div>

        {/* RIGHT COLUMN: Meals & Assignment */}
        <div className="space-y-6">
          <div className="bg-card border border-border rounded-xl p-6 shadow-sm opacity-100 transition-opacity">
            <div className="flex items-center gap-2 mb-4">
              <Utensils className="h-5 w-5 text-primary" />
              <h2 className="text-xl font-semibold text-foreground">2. Add Meal to Plan</h2>
            </div>
            <form onSubmit={handleAddMeal} className="space-y-4">
              <div>
                <label className={labelClass}>Meal Name <span className="text-red-500">*</span></label>
                <input type="text" required value={mealData.name} onChange={e => setMealData({...mealData, name: e.target.value})} className={inputClass} placeholder="e.g., Chicken & Rice" />
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                <div><label className={labelClass}>Calories</label><input type="number" value={mealData.calories} onChange={e => setMealData({...mealData, calories: parseInt(e.target.value) || 0})} className={inputClass} /></div>
                <div><label className={labelClass}>Protein (g)</label><input type="number" value={mealData.protein} onChange={e => setMealData({...mealData, protein: parseInt(e.target.value) || 0})} className={inputClass} /></div>
                <div><label className={labelClass}>Carbs (g)</label><input type="number" value={mealData.carbs} onChange={e => setMealData({...mealData, carbs: parseInt(e.target.value) || 0})} className={inputClass} /></div>
                <div><label className={labelClass}>Fats (g)</label><input type="number" value={mealData.fats} onChange={e => setMealData({...mealData, fats: parseInt(e.target.value) || 0})} className={inputClass} /></div>
              </div>
              <Button type="submit" variant="secondary" className="w-full">Add Meal to Target Plan</Button>
            </form>
          </div>

          <div className="bg-card border border-border rounded-xl p-6 shadow-sm">
            <div className="flex items-center gap-2 mb-4">
              <UserPlus className="h-5 w-5 text-primary" />
              <h2 className="text-xl font-semibold text-foreground">3. Assign to Client</h2>
            </div>
            <form onSubmit={handleAssignClient} className="space-y-4">
              <div>
                <label className={labelClass}>Select Client <span className="text-red-500">*</span></label>
                
                                <select 
                    required 
                    value={clientId} 
                    onChange={e => setClientId(e.target.value)} 
                    className={inputClass}
                    >
                    <option value="" disabled>-- Choose a client --</option>
                    
                    {clients.length === 0 && <option disabled>No clients found</option>}
                    
                    {clients.map((client: any) => (
                        /* Matching your console log exactly:
                        - Value uses 'userId' (lowercase u)
                        - Display text uses 'client.user.name' (lowercase u and n)
                        */
                        <option key={client.userId} value={client.userId}>
                        {client.user?.name || "Unnamed Client"}
                        </option>
                    ))}
                    </select>
              </div>
              <Button type="submit" className="w-full">Assign Plan to Client</Button>
            </form>
          </div>
        </div>
      </div>

      {/* Admin View Table */}
      {(currentUserRole === 'Admin' || currentUserRole === 'ADMIN') && (
        <div className="mt-8 bg-card border border-border rounded-xl p-6">
          <h2 className="text-xl font-semibold text-foreground mb-4">Admin: All System Diet Plans</h2>
          {allPlans.length === 0 ? (
            <p className="text-muted-foreground text-sm">No diet plans found in the system.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left text-muted-foreground">
                <thead className="text-xs uppercase bg-background text-foreground border-b border-border">
                  <tr>
                    <th className="px-4 py-3 font-medium">Plan ID</th>
                    <th className="px-4 py-3 font-medium">Name</th>
                    <th className="px-4 py-3 font-medium">Description</th>
                    <th className="px-4 py-3 font-medium text-right">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {allPlans.map((plan: any) => (
                    <tr key={plan.id || plan.Id} className="border-b border-border hover:bg-background/50 transition-colors">
                      <td className="px-4 py-3 font-mono text-xs">{plan.id || plan.Id}</td>
                      <td className="px-4 py-3 font-semibold text-foreground">{plan.name || plan.Name}</td>
                      <td className="px-4 py-3 truncate max-w-xs">{plan.description || plan.Description}</td>
                      <td className="px-4 py-3 text-right">
                        <Button variant="ghost" size="sm" onClick={() => setActivePlanId(plan.id || plan.Id)}>
                          Select
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default DietPlanManagement;