// Static data for charts and analytics when API is not available
export const chartData = {
  monthlyTasks: [
    { name: 'January', completed: 12, overdue: 2 },
{ name: 'February', completed: 19, overdue: 3 },
{ name: 'March', completed: 15, overdue: 1 },
{ name: 'April', completed: 17, overdue: 2 },
{ name: 'May', completed: 14, overdue: 1 },
{ name: 'June', completed: 20, overdue: 0 }
  ],
  
  taskDistribution: [
    { name: 'Complete', value: 3, color: '#10b981' },
    { name: 'In Progress', value: 2, color: '#f59e0b' },
    { name: 'Overdue', value: 0, color: '#ef4444' },
    { name: 'Scheduleds', value: 1, color: '#6366f1' }
  ],

  productivity: [
    { name: 'Week 1', value: 75 },
    { name: 'Week 2', value: 82 },
    { name: 'Week 3', value: 88 },
    { name: 'Week 4', value: 91 },
  ],

  teamDistribution: [
    { name: 'Development Team', value: 15, color: '#8b5cf6' },
    { name: 'Marketing Team', value: 8, color: '#06b6d4' },
    { name: 'Sales Team', value: 12, color: '#10b981' },
    { name: 'Management', value: 5, color: '#f59e0b' }
  ]
};

export const priorityLabels = {
  high: 'High',
  medium: 'Medium', 
  low: 'Low'
};

export const statusLabels = {
 pending: 'Scheduled',
in_progress: 'In Progress',
completed: 'Completed',
overdue: 'Overdue'
};

export const roleLabels = {
  admin: 'System Administrator',
manager: 'Manager',
employee: 'Employee'
};
