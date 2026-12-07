import { CheckCircle, Clock, XCircle, History, Trash2, HelpCircle } from 'lucide-react';

interface StatusWidgetProps {
  status: string;
}

export function getStatusColor(status: string): { icon: React.ReactNode; color: string } {
  let icon;
  let color;
  switch (status.toLowerCase()) {
    case 'pending':
      icon = <Clock size={12} />;
      color = 'var(--kPendingButtonColor)';
      break;
    case 'confirmed':
    case 'completed':
    case 'delivered':
    case 'accepted':
      icon = <CheckCircle size={12} />;
      color = 'var(--kAcceptButtonColor)';
      break;
    case 'discarded':
      icon = <Trash2 size={12} />;
      color = 'var(--kCancelButtonColor)';
      break;
    case 'withdrawn':
      icon = <History size={12} />;
      color = 'var(--kCancelButtonColor)';
      break;
    case 'cancelled':
    case 'rejected':
      icon = <XCircle size={12} />;
      color = 'var(--kCancelButtonColor)';
      break;
    default:
      icon = <HelpCircle size={12} />;
      color = 'var(--kPendingButtonColor)';
  }
console.log(color);
return {
  icon:icon,color:color
};
}
const StatusWidget = ({ status }: StatusWidgetProps) => {
    console.log(status);

    const {icon, color} =getStatusColor(status)
  return (
    <div className="flex items-center gap-1">
      <div 
      style={{
        color: color
      }}
  
      >{icon}</div>
      <span 
        className="text-[10px] font-medium uppercase"
        style={{ color }}
      >
        {status}
      </span>
     
    </div>
  );
};

export default StatusWidget; 