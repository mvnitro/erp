import React, { useState, useEffect } from 'react';
import { EditIcon, DeleteIcon } from './icons';
import AutocompleteSelect from './AutocompleteSelect';

export interface Column<T> {
  header: string;
  accessor: keyof T | ((item: T) => React.ReactNode);
}

export interface FormField {
    name: string;
    label: string;
    type: 'text' | 'number' | 'date' | 'select' | 'textarea' | 'password' | 'checkbox' | 'currency' | 'autocomplete' | 'file';
    options?: { value: string; label: string }[];
    required?: boolean;
    disabled?: (formData: Record<string, any>) => boolean;
    checked?: boolean; // For single checkbox
    pages?: string[]; // For checkbox group
    accept?: string; // For file input
    mask?: 'cnpj' | 'phone' | 'zipCode';
}

interface CrudTableProps<T extends { id: string }> {
  title: string;
  columns: Column<T>[];
  data: T[];
  formFields: FormField[];
  onSave: (item: T, isNew: boolean) => void;
  onDelete: (id: string) => void;
  canEdit: boolean;
  onFormChange?: (formData: Partial<T>, fieldName: string) => Partial<T>;
}

const applyMask = (value: string, maskType: 'cnpj' | 'phone' | 'zipCode') => {
    const digitsOnly = value.replace(/\D/g, '');
    if (!digitsOnly) return '';

    switch (maskType) {
        case 'cnpj':
            return digitsOnly
                .slice(0, 14)
                .replace(/^(\d{2})(\d)/, '$1.$2')
                .replace(/^(\d{2})\.(\d{3})(\d)/, '$1.$2.$3')
                .replace(/\.(\d{3})(\d)/, '.$1/$2')
                .replace(/(\d{4})(\d)/, '$1-$2');
        case 'phone':
            if (digitsOnly.length <= 10) {
                return digitsOnly
                    .slice(0, 10)
                    .replace(/^(\d{2})(\d)/, '($1) $2')
                    .replace(/(\d{4})(\d)/, '$1-$2');
            }
            return digitsOnly
                .slice(0, 11)
                .replace(/^(\d{2})(\d)/, '($1) $2')
                .replace(/(\d{5})(\d)/, '$1-$2');
        case 'zipCode':
            return digitsOnly
                .slice(0, 8)
                .replace(/^(\d{5})(\d)/, '$1-$2');
        default:
            return value;
    }
};

export const CrudTable = <T extends { id: string }>({ title, columns, data, formFields, onSave, onDelete, canEdit, onFormChange }: CrudTableProps<T>) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<T | null>(null);
  const [formData, setFormData] = useState<Partial<T>>({});
  const [formError, setFormError] = useState<string | null>(null);

  const formatCurrencyForInput = (value: number | undefined | null): string => {
      if (value === null || value === undefined) return '';
      return new Intl.NumberFormat('pt-BR', {
          minimumFractionDigits: 2,
          maximumFractionDigits: 2,
      }).format(value);
  };
  
  const openModal = (item: T | null = null) => {
    setFormError(null);
    setEditingItem(item);
    setFormData(item || {});
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setEditingItem(null);
    setFormData({});
    setFormError(null);
  };

  const handleFieldChange = (name: string, value: any) => {
    let newFormData = { ...formData, [name]: value };
    if (onFormChange) {
        newFormData = onFormChange(newFormData, name);
    }
    setFormData(newFormData);
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value, type } = e.target;
    const fieldDef = formFields.find(f => f.name === name);

    if (type === 'file') {
        const file = (e.target as HTMLInputElement).files?.[0];
        if (file) {
            const reader = new FileReader();
            reader.onloadend = () => {
                handleFieldChange(name, reader.result as string);
            };
            reader.readAsDataURL(file);
        }
        return;
    } 
    
    if (type === 'checkbox') {
        const { checked } = e.target as HTMLInputElement;
        handleFieldChange(name, checked);
        return;
    } 
    
    let finalValue: any = value;
    if (fieldDef?.mask) {
        finalValue = applyMask(value, fieldDef.mask);
    } else if (fieldDef?.type === 'currency') {
        const numericString = value.replace(/[^\d]/g, '');
        finalValue = Number(numericString) / 100;
    } else if (type === 'number') {
        finalValue = parseFloat(value) || 0;
    }
    
    handleFieldChange(name, finalValue);
  };
  
  const handleCheckboxGroupChange = (name: string, value: string) => {
    const currentValues = (formData[name as keyof T] as unknown as string[]) || [];
    const newValues = currentValues.includes(value)
      ? currentValues.filter(v => v !== value)
      : [...currentValues, value];
    handleFieldChange(name, newValues);
  };


  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    const isNew = !editingItem;
    const submittedId = (formData as T).id;

    const idFieldInForm = formFields.some(field => field.name === 'id');

    if (isNew && idFieldInForm) {
        if (!submittedId || submittedId.trim() === '') {
            setFormError('O campo de identificação principal (Nº) é obrigatório.');
            return;
        }

        if (data.some(item => item.id.toLowerCase() === submittedId.toLowerCase())) {
            setFormError(`O ID "${submittedId}" já existe. Por favor, insira um valor único.`);
            return;
        }
    }
    
    onSave(formData as T, isNew);
    closeModal();
  };

  const renderCellValue = (item: T, accessor: Column<T>['accessor']) => {
    if (typeof accessor === 'function') {
      return accessor(item);
    }
    return item[accessor] as React.ReactNode;
  };
  
  const renderFormField = (field: FormField) => {
    const isFieldDisabled = field.disabled ? field.disabled(formData) : false;
    
    const commonProps = {
      id: field.name,
      name: field.name,
      required: field.required,
      disabled: isFieldDisabled,
      className: `mt-1 block w-full px-3 py-2 bg-white dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-md shadow-sm focus:outline-none focus:ring-primary focus:border-primary sm:text-sm ${isFieldDisabled ? 'bg-slate-100 dark:bg-slate-800 cursor-not-allowed' : ''}`
    };

    switch (field.type) {
        case 'textarea':
            return <textarea {...commonProps} value={(formData[field.name as keyof T] as any) || ''} rows={3} onChange={handleInputChange}/>;
        case 'select':
            return (
                <select {...commonProps} value={(formData[field.name as keyof T] as any) || ''} onChange={handleInputChange}>
                    <option value="">Selecione...</option>
                    {field.options?.map(opt => <option key={opt.value} value={opt.value}>{opt.label}</option>)}
                </select>
            );
        case 'autocomplete':
             return (
                <AutocompleteSelect
                    options={field.options || []}
                    value={(formData[field.name as keyof T] as any) || ''}
                    onChange={(value) => handleFieldChange(field.name, value)}
                    disabled={isFieldDisabled}
                />
             );
        case 'currency':
            return (
                 <div className="relative">
                    <span className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-slate-500 dark:text-slate-400">R$</span>
                    <input 
                        type="text" 
                        {...commonProps} 
                        value={formatCurrencyForInput(formData[field.name as keyof T] as any)} 
                        onChange={handleInputChange}
                        className={commonProps.className + " pl-10"}
                    />
                </div>
            )
        case 'file':
            const fileUrl = formData[field.name as keyof T] as string;
            const isImage = fileUrl && fileUrl.startsWith('data:image/');
            return (
                <div>
                    <input 
                        type="file" 
                        id={field.name}
                        name={field.name}
                        accept={field.accept || '*'}
                        onChange={handleInputChange}
                        className="mt-1 block w-full text-sm text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-primary/10 file:text-primary hover:file:bg-primary/20"
                    />
                    {fileUrl && (
                        <div className="mt-2">
                            {isImage ? (
                                <img src={fileUrl} alt="Preview" className="h-24 w-auto rounded-md object-cover" />
                            ) : (
                                <div className="flex items-center space-x-2 text-sm text-slate-600 dark:text-slate-300">
                                   <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>
                                   <a href={fileUrl} target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">Arquivo anexado. Clique para ver.</a>
                                </div>
                            )}
                        </div>
                    )}
                </div>
            );
        case 'checkbox':
             if (field.pages) {
                return (
                    <div className="mt-2 space-y-2 grid grid-cols-2">
                        {field.pages.map(page => (
                            <div key={page} className="flex items-center">
                                <input
                                    type="checkbox"
                                    id={`${field.name}-${page}`}
                                    name={field.name}
                                    value={page}
                                    checked={((formData[field.name as keyof T] as unknown as string[]) || []).includes(page)}
                                    onChange={() => handleCheckboxGroupChange(field.name, page)}
                                    className="h-4 w-4 text-primary focus:ring-primary border-slate-300 rounded"
                                />
                                <label htmlFor={`${field.name}-${page}`} className="ml-2 block text-sm text-slate-900 dark:text-slate-300">
                                    {page}
                                </label>
                            </div>
                        ))}
                    </div>
                );
            }
            return (
                <div className="flex items-center mt-2">
                    <input 
                        type="checkbox" 
                        {...commonProps} 
                        checked={(formData[field.name as keyof T] as any) || false}
                        onChange={handleInputChange}
                        className="h-4 w-4 text-primary focus:ring-primary border-slate-300 rounded"
                    />
                     <label htmlFor={field.name} className="ml-2 block text-sm text-slate-900 dark:text-slate-300">{field.label}</label>
                </div>
            );
        default:
            return <input type={field.type} {...commonProps} value={(formData[field.name as keyof T] as any) || ''} onChange={handleInputChange} />;
    }
  }


  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-3xl font-bold text-dark dark:text-light">{title}</h2>
        <button 
          onClick={() => openModal()} 
          className="bg-primary hover:bg-primary-dark text-white font-bold py-2 px-4 rounded-lg shadow-md transition-colors duration-200 flex items-center disabled:bg-slate-400 disabled:cursor-not-allowed"
          disabled={!canEdit}
          aria-disabled={!canEdit}
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
          </svg>
          Adicionar Novo
        </button>
      </div>
      <div className="bg-white dark:bg-slate-800 rounded-xl shadow-md overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left text-slate-500 dark:text-slate-400">
            <thead className="text-xs text-slate-700 uppercase bg-slate-50 dark:bg-slate-700 dark:text-slate-300">
              <tr>
                {columns.map((col, i) => <th key={i} scope="col" className="px-6 py-3">{col.header}</th>)}
                <th scope="col" className="px-6 py-3 text-right">Ações</th>
              </tr>
            </thead>
            <tbody>
              {data.map(item => (
                <tr key={item.id} className="bg-white dark:bg-slate-800 border-b dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-600">
                  {columns.map((col, i) => <td key={i} className="px-6 py-4 whitespace-nowrap">{renderCellValue(item, col.accessor)}</td>)}
                  <td className="px-6 py-4 text-right space-x-2 whitespace-nowrap">
                    <button onClick={() => openModal(item)} className="text-primary hover:text-primary-dark p-1 disabled:text-slate-400 disabled:cursor-not-allowed" disabled={!canEdit} aria-disabled={!canEdit}><EditIcon className="w-5 h-5" /></button>
                    <button onClick={() => onDelete(item.id)} className="text-red-500 hover:text-red-700 p-1 disabled:text-slate-400 disabled:cursor-not-allowed" disabled={!canEdit} aria-disabled={!canEdit}><DeleteIcon className="w-5 h-5" /></button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50" aria-modal="true">
          <div className="bg-white dark:bg-slate-800 rounded-lg shadow-xl w-full max-w-2xl transform transition-all">
            <form onSubmit={handleSubmit}>
                <div className="p-6">
                    <h3 className="text-xl font-semibold text-dark dark:text-light">{editingItem ? 'Editar' : 'Adicionar'} {title.slice(0,-1)}</h3>
                    {formError && <p className="mt-2 text-sm text-red-600 bg-red-100 dark:bg-red-900/20 p-3 rounded-md">{formError}</p>}
                    <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-4 max-h-[60vh] overflow-y-auto pr-2">
                        {formFields.map(field => (
                            <div key={field.name} className={(field.type === 'textarea' || field.pages || field.type === 'file' || ['street', 'neighborhood', 'city', 'state', 'zipCode'].includes(field.name)) ? 'md:col-span-1' : 'md:col-span-2'}>
                                { (['street', 'neighborhood'].includes(field.name)) && <div className="md:col-span-1"></div>}
                                { (field.type === 'textarea' || field.pages || field.type === 'file') ? <div className="md:col-span-2">
                                <label htmlFor={field.name} className="block text-sm font-medium text-slate-700 dark:text-slate-300">{field.label}</label>
                                {renderFormField(field)}
                                </div> : <div>
                                <label htmlFor={field.name} className="block text-sm font-medium text-slate-700 dark:text-slate-300">{field.label}</label>
                                {renderFormField(field)}
                                </div>}
                            </div>
                        ))}
                    </div>
                </div>
                <div className="bg-slate-50 dark:bg-slate-900 px-6 py-3 flex justify-end space-x-3 rounded-b-lg">
                    <button type="button" onClick={closeModal} className="py-2 px-4 bg-white dark:bg-slate-700 text-sm font-medium text-slate-700 dark:text-slate-200 rounded-md border border-slate-300 dark:border-slate-600 hover:bg-slate-100 dark:hover:bg-slate-600">Cancelar</button>
                    <button type="submit" className="py-2 px-4 bg-primary text-sm font-medium text-white rounded-md shadow-sm hover:bg-primary-dark">Salvar</button>
                </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};