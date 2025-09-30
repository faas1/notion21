import { useState } from 'react';
import { useNotionStore } from '@/stores/notionStore';
import type { Database, DatabaseViewType } from '@/types/notion';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Table, Kanban, Calendar as CalendarIcon, List, Plus, Trash2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

interface DatabaseViewProps {
  database: Database;
}

export const DatabaseView = ({ database }: DatabaseViewProps) => {
  const { updateDatabase, deleteDatabase } = useNotionStore();
  const [editingTitle, setEditingTitle] = useState(false);

  const views: { type: DatabaseViewType; icon: any; label: string }[] = [
    { type: 'table', icon: Table, label: 'Tabela' },
    { type: 'board', icon: Kanban, label: 'Kanban' },
    { type: 'calendar', icon: CalendarIcon, label: 'Calendário' },
    { type: 'list', icon: List, label: 'Lista' },
  ];

  const addRow = () => {
    const newRow = {
      id: Date.now().toString(),
      values: {},
    };
    database.fields.forEach(field => {
      newRow.values[field.id] = field.type === 'checkbox' ? false : '';
    });
    updateDatabase(database.id, {
      rows: [...database.rows, newRow],
    });
  };

  const deleteRow = (rowId: string) => {
    updateDatabase(database.id, {
      rows: database.rows.filter(r => r.id !== rowId),
    });
  };

  const updateRowValue = (rowId: string, fieldId: string, value: any) => {
    updateDatabase(database.id, {
      rows: database.rows.map(row =>
        row.id === rowId
          ? { ...row, values: { ...row.values, [fieldId]: value } }
          : row
      ),
    });
  };

  const renderTableView = () => (
    <div className="overflow-x-auto">
      <table className="w-full border-collapse">
        <thead>
          <tr className="bg-muted">
            {database.fields.map(field => (
              <th key={field.id} className="px-4 py-2 text-left text-sm font-semibold border-b border-r border-border">
                {field.name}
              </th>
            ))}
            <th className="w-12 border-b border-border"></th>
          </tr>
        </thead>
        <tbody>
          {database.rows.map(row => (
            <tr key={row.id} className="hover:bg-muted/50">
              {database.fields.map(field => (
                <td key={field.id} className="px-4 py-2 border-b border-r border-border">
                  {field.type === 'select' ? (
                    <Select
                      value={row.values[field.id] || ''}
                      onValueChange={(value) => updateRowValue(row.id, field.id, value)}
                    >
                      <SelectTrigger className="h-8">
                        <SelectValue placeholder="Selecione..." />
                      </SelectTrigger>
                      <SelectContent>
                        {field.options?.map(option => (
                          <SelectItem key={option} value={option}>
                            {option}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  ) : field.type === 'checkbox' ? (
                    <input
                      type="checkbox"
                      checked={row.values[field.id] || false}
                      onChange={(e) => updateRowValue(row.id, field.id, e.target.checked)}
                      className="h-4 w-4"
                    />
                  ) : (
                    <Input
                      type={field.type === 'number' ? 'number' : 'text'}
                      value={row.values[field.id] || ''}
                      onChange={(e) => updateRowValue(row.id, field.id, e.target.value)}
                      className="h-8 text-sm"
                    />
                  )}
                </td>
              ))}
              <td className="border-b border-border">
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-8 w-8 p-0"
                  onClick={() => deleteRow(row.id)}
                >
                  <Trash2 className="h-3 w-3" />
                </Button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <Button
        variant="ghost"
        size="sm"
        onClick={addRow}
        className="mt-2 w-full text-sm"
      >
        <Plus className="h-4 w-4 mr-2" />
        Nova linha
      </Button>
    </div>
  );

  const renderBoardView = () => {
    const statusField = database.fields.find(f => f.type === 'select');
    if (!statusField?.options) {
      return <div className="p-4 text-sm text-muted-foreground">Adicione um campo de seleção para usar a visualização Kanban</div>;
    }

    return (
      <div className="flex gap-4 overflow-x-auto p-4">
        {statusField.options.map(status => (
          <div key={status} className="flex-shrink-0 w-64 bg-muted rounded-lg p-3">
            <div className="font-semibold text-sm mb-3">{status}</div>
            <div className="space-y-2">
              {database.rows
                .filter(row => row.values[statusField.id] === status)
                .map(row => (
                  <div key={row.id} className="bg-background p-3 rounded border border-border hover:shadow-sm transition-shadow">
                    {database.fields
                      .filter(f => f.id !== statusField.id)
                      .map(field => (
                        <div key={field.id} className="text-sm mb-1">
                          <span className="font-medium">{field.name}:</span>{' '}
                          {row.values[field.id]?.toString() || '-'}
                        </div>
                      ))}
                  </div>
                ))}
            </div>
          </div>
        ))}
      </div>
    );
  };

  const renderListView = () => (
    <div className="space-y-2 p-4">
      {database.rows.map(row => (
        <div key={row.id} className="flex items-center gap-4 p-3 bg-muted rounded hover:bg-muted/70 transition-colors">
          {database.fields.map(field => (
            <div key={field.id} className="flex-1">
              <div className="text-xs text-muted-foreground mb-1">{field.name}</div>
              <div className="text-sm">{row.values[field.id]?.toString() || '-'}</div>
            </div>
          ))}
          <Button
            variant="ghost"
            size="sm"
            onClick={() => deleteRow(row.id)}
          >
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>
      ))}
      <Button
        variant="ghost"
        size="sm"
        onClick={addRow}
        className="w-full"
      >
        <Plus className="h-4 w-4 mr-2" />
        Nova linha
      </Button>
    </div>
  );

  const renderCalendarView = () => (
    <div className="p-4 text-center text-muted-foreground">
      Visualização de calendário em desenvolvimento
    </div>
  );

  return (
    <div className="border border-border rounded-lg overflow-hidden">
      <div className="flex items-center justify-between p-3 border-b border-border bg-muted/30">
        <div className="flex items-center gap-2">
          {editingTitle ? (
            <Input
              value={database.title}
              onChange={(e) => updateDatabase(database.id, { title: e.target.value })}
              onBlur={() => setEditingTitle(false)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') setEditingTitle(false);
              }}
              className="h-7 text-sm font-semibold w-48"
              autoFocus
            />
          ) : (
            <h3
              className="text-sm font-semibold cursor-pointer hover:bg-muted px-2 py-1 rounded"
              onClick={() => setEditingTitle(true)}
            >
              {database.title}
            </h3>
          )}
        </div>
        
        <div className="flex items-center gap-2">
          <div className="flex gap-1 bg-background rounded p-1">
            {views.map(({ type, icon: Icon, label }) => (
              <Button
                key={type}
                variant={database.view === type ? 'secondary' : 'ghost'}
                size="sm"
                className="h-7 px-2"
                onClick={() => updateDatabase(database.id, { view: type })}
                title={label}
              >
                <Icon className="h-4 w-4" />
              </Button>
            ))}
          </div>
          
          <Button
            variant="ghost"
            size="sm"
            onClick={() => deleteDatabase(database.id)}
            className="h-7"
          >
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>
      </div>

      <div>
        {database.view === 'table' && renderTableView()}
        {database.view === 'board' && renderBoardView()}
        {database.view === 'list' && renderListView()}
        {database.view === 'calendar' && renderCalendarView()}
      </div>
    </div>
  );
};
