'use client';
import { Input } from '@/components/ui/Input';
export interface LineItem {
  id: string;
  name: string;
  quantity: string;
  unit: string;
  sellingPrice: string;
  costPrice: string;
}
interface ItemRowProps {
  item: LineItem;
  index: number;
  onChange: (id: string, field: keyof LineItem, value: string) => void;
  onRemove: (id: string) => void;
  canRemove: boolean;
}
export function ItemRow({
  item,
  index,
  onChange,
  onRemove,
  canRemove,
}: ItemRowProps) {
  const set =
    (field: keyof LineItem) => (e: React.ChangeEvent<HTMLInputElement>) =>
      onChange(item.id, field, e.target.value);
  const lineTotal =
    (parseFloat(item.quantity) || 0) * (parseFloat(item.sellingPrice) || 0);
  const lineProfit =
    (parseFloat(item.quantity) || 0) *
    ((parseFloat(item.sellingPrice) || 0) - (parseFloat(item.costPrice) || 0));
  return (
    <div className="bg-gray-50 rounded-xl p-3 space-y-3">
      <div className="flex items-center justify-between">
        <span className="text-xs font-medium text-gray-400 uppercase tracking-wider">
          Item {index + 1}
        </span>
        {canRemove && (
          <button
            type="button"
            onClick={() => onRemove(item.id)}
            className="text-gray-300 hover:text-red-400 transition-colors"
          >
            <svg
              className="w-4 h-4"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          </button>
        )}
      </div>
      <div className="flex gap-2">
        <div className="flex-1">
          <Input
            placeholder="Item name"
            value={item.name}
            onChange={set('name')}
          />
        </div>
        <div className="w-20">
          <Input placeholder="Unit" value={item.unit} onChange={set('unit')} />
        </div>
      </div>
      <div className="grid grid-cols-3 gap-2">
        <Input
          label="Qty"
          type="number"
          placeholder="1"
          min="0"
          step="0.001"
          value={item.quantity}
          onChange={set('quantity')}
        />
        <Input
          label="Sell ₹"
          type="number"
          placeholder="0"
          min="0"
          step="0.01"
          value={item.sellingPrice}
          onChange={set('sellingPrice')}
        />
        <Input
          label="Cost ₹"
          type="number"
          placeholder="0"
          min="0"
          step="0.01"
          value={item.costPrice}
          onChange={set('costPrice')}
        />
      </div>
      {lineTotal > 0 && (
        <div className="flex items-center justify-between text-xs pt-1 border-t border-gray-200">
          <span className="text-gray-400">Line total</span>
          <div className="flex items-center gap-3">
            <span className="font-medium text-gray-700">
              ₹{lineTotal.toLocaleString('en-IN', { maximumFractionDigits: 2 })}
            </span>
            <span
              className={`font-medium ${lineProfit >= 0 ? 'text-green-600' : 'text-red-500'}`}
            >
              {lineProfit >= 0 ? '+' : ''}₹
              {lineProfit.toLocaleString('en-IN', { maximumFractionDigits: 2 })}{' '}
              profit
            </span>
          </div>
        </div>
      )}
    </div>
  );
}
