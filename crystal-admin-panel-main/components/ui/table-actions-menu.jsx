import React from 'react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
} from './dropdown-menu';

/**
 * Reusable kebab menu component for table actions
 * @param {Array} actions - Array of action objects with { label, onClick, icon, className }
 */
export default function TableActionsMenu({ actions = [] }) {
  if (!actions || actions.length === 0) {
    return null;
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          className="table-kebab-btn"
          aria-label="Actions"
        >
          <i className="fas fa-ellipsis-vertical"></i>
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="action-dropdown-menu">
        {actions.map((action, index) => (
          <React.Fragment key={index}>
            <DropdownMenuItem
              onClick={action.onClick}
              className={`action-menu-item ${action.className || ''}`}
            >
              {action.icon && <i className={`${action.icon}`} style={{marginRight: '12px', fontSize: '15px'}}></i>}
              <span style={{fontSize: '15px', fontWeight: '500'}}>{action.label}</span>
            </DropdownMenuItem>
            {index < actions.length - 1 && <DropdownMenuSeparator />}
          </React.Fragment>
        ))}
      </DropdownMenuContent>

      <style jsx global>{`
        .table-kebab-btn {
          background: transparent;
          border: none;
          color: #7A4E27;
          font-size: 20px;
          padding: 8px 12px;
          cursor: pointer;
          border-radius: 6px;
          transition: all 0.2s ease;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .table-kebab-btn:hover {
          background: rgba(122, 78, 39, 0.1);
          color: #5A3818;
        }

        .table-kebab-btn:active {
          transform: scale(0.95);
        }

        .action-dropdown-menu {
          min-width: 180px !important;
          padding: 8px !important;
        }

        .action-menu-item {
          padding: 12px 16px !important;
          cursor: pointer;
          display: flex;
          align-items: center;
          border-radius: 6px !important;
          margin: 4px 0 !important;
          transition: all 0.2s ease !important;
        }

        .action-menu-item:hover {
          background-color: #F7F3E9 !important;
          color: #5A3818 !important;
        }

        .action-menu-item:active {
          background-color: rgba(122, 78, 39, 0.15) !important;
        }

        .action-menu-item.text-danger {
          color: #dc3545;
        }

        .action-menu-item.text-danger:hover {
          background-color: rgba(220, 53, 69, 0.1) !important;
          color: #c82333 !important;
        }
      `}</style>
    </DropdownMenu>
  );
}
