import { AlertTriangle, Trash2, X, ShieldAlert } from 'lucide-react';

const ConfirmModal = ({ 
  isOpen, 
  onClose, 
  onConfirm, 
  title = 'Are you sure?', 
  message = 'This action cannot be undone. Please confirm to proceed.', 
  confirmText = 'Confirm Delete', 
  cancelText = 'Cancel',
  type = 'danger', // 'danger', 'warning', 'info'
  isLoading = false
}) => {
  if (!isOpen) return null;

  const typeConfig = {
    danger: {
      icon: <Trash2 className="w-8 h-8 text-red-600" />,
      bgIcon: 'bg-red-50',
      borderIcon: 'border-red-100',
      btnColor: 'bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-700 hover:to-rose-700 focus:ring-red-500',
      titleColor: 'text-red-900'
    },
    warning: {
      icon: <AlertTriangle className="w-8 h-8 text-amber-600" />,
      bgIcon: 'bg-amber-50',
      borderIcon: 'border-amber-100',
      btnColor: 'bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 focus:ring-amber-500',
      titleColor: 'text-amber-900'
    },
    info: {
      icon: <ShieldAlert className="w-8 h-8 text-teal-600" />,
      bgIcon: 'bg-teal-50',
      borderIcon: 'border-teal-100',
      btnColor: 'bg-gradient-to-r from-teal-600 to-emerald-600 hover:from-teal-700 hover:to-emerald-700 focus:ring-teal-500',
      titleColor: 'text-teal-900'
    }
  };

  const currentType = typeConfig[type] || typeConfig.danger;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm transition-all duration-300">
      {/* Modal Container */}
      <div className="bg-white rounded-2xl max-w-md w-full shadow-2xl border border-slate-100 overflow-hidden transform scale-100 transition-all">
        
        {/* Header close button */}
        <div className="flex justify-end p-4 absolute right-0 top-0">
          <button 
            type="button" 
            onClick={onClose}
            className="text-slate-400 hover:text-slate-600 hover:bg-slate-100 p-1.5 rounded-lg transition-all"
            disabled={isLoading}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 pt-8 space-y-4">
          <div className="flex flex-col items-center text-center space-y-4">
            {/* Visual Icon Alert */}
            <div className={`h-16 w-16 ${currentType.bgIcon} border ${currentType.borderIcon} rounded-full flex items-center justify-center shadow-inner animate-pulse`}>
              {currentType.icon}
            </div>
            
            {/* Typography */}
            <div className="space-y-1.5">
              <h3 className={`text-lg font-extrabold ${currentType.titleColor} tracking-tight`}>{title}</h3>
              <p className="text-sm text-slate-500 font-medium leading-relaxed max-w-xs mx-auto">
                {message}
              </p>
            </div>
          </div>

          {/* Action buttons */}
          <div className="pt-4 flex gap-3 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              disabled={isLoading}
              className="flex-1 py-2.5 border border-slate-200 text-slate-600 rounded-xl text-sm font-bold hover:bg-slate-50 transition-all hover:scale-[1.01] active:scale-[0.99] disabled:opacity-50"
            >
              {cancelText}
            </button>
            <button
              type="button"
              onClick={onConfirm}
              disabled={isLoading}
              className={`flex-1 py-2.5 text-white rounded-xl text-sm font-bold shadow-md transition-all hover:scale-[1.01] active:scale-[0.99] focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:opacity-50 flex items-center justify-center gap-2 ${currentType.btnColor}`}
            >
              {isLoading ? (
                <span className="flex items-center gap-1.5">
                  <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></span>
                  Processing...
                </span>
              ) : (
                confirmText
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ConfirmModal;
