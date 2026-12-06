import React, { useState, useEffect } from 'react';
import { getCrops, addCrop, updateCrop, deleteCrop } from '../../services/cropService';
import { Crop, HealthStatus } from '../../types';
import { useToast } from '../../context/ToastContext';
import {
  Sprout,
  Plus,
  Edit2,
  Trash2,
  Eye,
  CheckCircle2,
  AlertTriangle,
  X,
  Calendar,
  Layers,
  MapPin,
} from 'lucide-react';

export const MyCropsView: React.FC<{ onNavigateToDiagnosis?: () => void }> = ({
  onNavigateToDiagnosis,
}) => {
  const { showToast } = useToast();
  const [crops, setCrops] = useState<Crop[]>([]);
  const [selectedCrop, setSelectedCrop] = useState<Crop | null>(null);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [viewCrop, setViewCrop] = useState<Crop | null>(null);

  // Form State
  const [formData, setFormData] = useState<Omit<Crop, 'id'>>({
    name: 'Wheat',
    variety: 'HD-3226',
    areaAcres: 2.0,
    plantingDate: '15 Nov 2024',
    growthStage: 'Vegetative',
    health: 'Healthy',
    targetHarvestDate: '15 Apr 2025',
    lastDiagnosis: 'Routine field scouting recorded healthy canopy.',
    notes: 'Certified seed sourced from PAU Kisan Mela.',
  });

  useEffect(() => {
    setCrops(getCrops());
  }, []);

  const handleOpenAdd = () => {
    setFormData({
      name: 'Wheat',
      variety: 'PBW 824',
      areaAcres: 1.5,
      plantingDate: '10 Nov 2024',
      growthStage: 'Vegetative',
      health: 'Healthy',
      targetHarvestDate: '12 Apr 2025',
      lastDiagnosis: 'Healthy foliage; no fungal spores observed.',
      notes: 'Line sowing with seed-cum-fertilizer drill.',
    });
    setIsAddModalOpen(true);
  };

  const handleSaveNew = (e: React.FormEvent) => {
    e.preventDefault();
    const created = addCrop(formData);
    setCrops(getCrops());
    setIsAddModalOpen(false);
    showToast({
      type: 'success',
      title: 'Crop Added',
      message: `${created.name} (${created.variety}) has been registered to your farm.`,
    });
  };

  const handleOpenEdit = (crop: Crop) => {
    setSelectedCrop(crop);
    setFormData({ ...crop });
    setIsEditModalOpen(true);
  };

  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCrop) return;
    updateCrop(selectedCrop.id, formData);
    setCrops(getCrops());
    setIsEditModalOpen(false);
    showToast({
      type: 'success',
      title: 'Crop Updated',
      message: `${formData.name} details have been updated.`,
    });
  };

  const handleDelete = (id: string, name: string) => {
    if (window.confirm(`Are you sure you want to remove ${name} from your active crops?`)) {
      deleteCrop(id);
      setCrops(getCrops());
      showToast({
        type: 'info',
        title: 'Crop Removed',
        message: `${name} was removed from your records.`,
      });
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-2xl border border-stone-200 p-5 sm:p-6 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-1.5 text-xs font-semibold text-emerald-800 mb-1">
            <Sprout className="w-4 h-4 text-emerald-600" />
            <span>Farm Ledger & Cultivated Acreage</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-stone-900 tracking-tight">
            My Crops Management
          </h1>
          <p className="text-xs text-stone-500 mt-1">
            Track crop growth stages, acreage, and pathological history across your farm plots.
          </p>
        </div>

        <button
          onClick={handleOpenAdd}
          className="px-4 py-2.5 bg-emerald-700 hover:bg-emerald-800 text-white font-semibold rounded-xl text-xs flex items-center gap-1.5 transition-colors shadow-sm self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>Add New Crop</span>
        </button>
      </div>

      {/* Crops Table / Cards List (Section 15) */}
      <div className="bg-white rounded-2xl border border-stone-200 shadow-xs overflow-hidden">
        <div className="p-4 border-b border-stone-100 flex items-center justify-between bg-stone-50/50">
          <span className="text-xs font-bold text-stone-900 uppercase tracking-wider">
            Active Planted Parcels ({crops.length})
          </span>
          <span className="text-xs text-stone-500">
            Total Area: <strong className="text-stone-800 tabular-nums">{crops.reduce((acc, c) => acc + c.areaAcres, 0).toFixed(1)} Acres</strong>
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-stone-100/70 text-stone-500 uppercase tracking-wider font-semibold border-b border-stone-200">
              <tr>
                <th className="py-3 px-4">Crop & Variety</th>
                <th className="py-3 px-4">Area</th>
                <th className="py-3 px-4">Planting Date</th>
                <th className="py-3 px-4">Growth Stage</th>
                <th className="py-3 px-4">Health Status</th>
                <th className="py-3 px-4">Last Pathology Diagnosis</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {crops.map((crop) => (
                <tr key={crop.id} className="hover:bg-stone-50/80 transition-colors">
                  <td className="py-3.5 px-4">
                    <div className="font-bold text-stone-900 text-sm">{crop.name}</div>
                    <div className="text-[11px] text-stone-500 font-mono">{crop.variety}</div>
                  </td>
                  <td className="py-3.5 px-4 font-semibold text-stone-800 tabular-nums">
                    {crop.areaAcres} acres
                  </td>
                  <td className="py-3.5 px-4 text-stone-600">
                    {crop.plantingDate}
                  </td>
                  <td className="py-3.5 px-4">
                    <span className="px-2 py-0.5 rounded-md bg-stone-100 text-stone-700 font-medium">
                      {crop.growthStage}
                    </span>
                  </td>
                  <td className="py-3.5 px-4">
                    <span
                      className={`px-2.5 py-0.5 rounded-full font-semibold ${
                        crop.health === 'Healthy'
                          ? 'bg-emerald-100 text-emerald-800'
                          : crop.health === 'Monitor'
                          ? 'bg-amber-100 text-amber-800'
                          : 'bg-rose-100 text-rose-800'
                      }`}
                    >
                      {crop.health}
                    </span>
                  </td>
                  <td className="py-3.5 px-4 max-w-xs text-stone-600 truncate">
                    {crop.lastDiagnosis || 'Clear'}
                  </td>
                  <td className="py-3.5 px-4 text-right">
                    <div className="flex items-center justify-end gap-1">
                      <button
                        onClick={() => setViewCrop(crop)}
                        className="p-1.5 text-stone-400 hover:text-stone-700 rounded-lg hover:bg-stone-100"
                        title="View details"
                      >
                        <Eye className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleOpenEdit(crop)}
                        className="p-1.5 text-stone-400 hover:text-stone-700 rounded-lg hover:bg-stone-100"
                        title="Edit crop"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDelete(crop.id, crop.name)}
                        className="p-1.5 text-stone-400 hover:text-rose-600 rounded-lg hover:bg-rose-50"
                        title="Delete crop"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add / Edit Crop Modal */}
      {(isAddModalOpen || isEditModalOpen) && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-950/60 backdrop-blur-xs"
        >
          <div className="w-full max-w-md bg-white rounded-2xl shadow-xl border border-stone-200 overflow-hidden">
            <div className="p-4 border-b border-stone-100 flex items-center justify-between bg-stone-50">
              <h3 className="text-sm font-bold text-stone-900">
                {isAddModalOpen ? 'Add New Farm Crop' : 'Edit Crop Details'}
              </h3>
              <button
                onClick={() => {
                  setIsAddModalOpen(false);
                  setIsEditModalOpen(false);
                }}
                className="p-1 text-stone-400 hover:text-stone-700"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={isAddModalOpen ? handleSaveNew : handleSaveEdit} className="p-5 space-y-3.5 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-stone-600 font-semibold mb-1">Crop Name</label>
                  <input
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="w-full px-3 py-2 bg-stone-50 border border-stone-300 rounded-xl"
                  />
                </div>
                <div>
                  <label className="block text-stone-600 font-semibold mb-1">Cultivar / Variety</label>
                  <input
                    type="text"
                    required
                    value={formData.variety}
                    onChange={(e) => setFormData({ ...formData, variety: e.target.value })}
                    className="w-full px-3 py-2 bg-stone-50 border border-stone-300 rounded-xl"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-stone-600 font-semibold mb-1">Area (Acres)</label>
                  <input
                    type="number"
                    step="0.1"
                    min="0.1"
                    required
                    value={formData.areaAcres}
                    onChange={(e) => setFormData({ ...formData, areaAcres: parseFloat(e.target.value) || 1 })}
                    className="w-full px-3 py-2 bg-stone-50 border border-stone-300 rounded-xl"
                  />
                </div>
                <div>
                  <label className="block text-stone-600 font-semibold mb-1">Planting Date</label>
                  <input
                    type="text"
                    value={formData.plantingDate}
                    onChange={(e) => setFormData({ ...formData, plantingDate: e.target.value })}
                    className="w-full px-3 py-2 bg-stone-50 border border-stone-300 rounded-xl"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-stone-600 font-semibold mb-1">Growth Stage</label>
                  <select
                    value={formData.growthStage}
                    onChange={(e) => setFormData({ ...formData, growthStage: e.target.value as any })}
                    className="w-full px-3 py-2 bg-stone-50 border border-stone-300 rounded-xl"
                  >
                    <option value="Germination">Germination</option>
                    <option value="Vegetative">Vegetative</option>
                    <option value="Flowering">Flowering</option>
                    <option value="Grain Filling">Grain Filling</option>
                    <option value="Maturity">Maturity</option>
                    <option value="Harvesting">Harvesting</option>
                  </select>
                </div>
                <div>
                  <label className="block text-stone-600 font-semibold mb-1">Health Status</label>
                  <select
                    value={formData.health}
                    onChange={(e) => setFormData({ ...formData, health: e.target.value as HealthStatus })}
                    className="w-full px-3 py-2 bg-stone-50 border border-stone-300 rounded-xl"
                  >
                    <option value="Healthy">Healthy</option>
                    <option value="Monitor">Monitor</option>
                    <option value="Action Needed">Action Needed</option>
                    <option value="Critical">Critical</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-stone-600 font-semibold mb-1">Agronomic Notes</label>
                <textarea
                  rows={2}
                  value={formData.notes || ''}
                  onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                  placeholder="Fertilizer applied, seed treatment, irrigation turns..."
                  className="w-full px-3 py-2 bg-stone-50 border border-stone-300 rounded-xl"
                />
              </div>

              <div className="pt-3 flex items-center justify-end gap-2 border-t border-stone-100">
                <button
                  type="button"
                  onClick={() => {
                    setIsAddModalOpen(false);
                    setIsEditModalOpen(false);
                  }}
                  className="px-4 py-2 bg-stone-100 hover:bg-stone-200 text-stone-700 font-medium rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-emerald-700 hover:bg-emerald-800 text-white font-semibold rounded-xl"
                >
                  Save Crop
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* View Crop Detail Modal */}
      {viewCrop && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-950/60 backdrop-blur-xs"
        >
          <div className="w-full max-w-md bg-white rounded-2xl shadow-xl border border-stone-200 p-6 space-y-4">
            <div className="flex items-start justify-between">
              <div>
                <span className="text-[10px] font-mono uppercase text-stone-400">Crop Profile</span>
                <h3 className="text-xl font-bold text-stone-900 mt-0.5">{viewCrop.name}</h3>
                <p className="text-xs text-stone-500 font-medium">Cultivar: {viewCrop.variety}</p>
              </div>
              <button onClick={() => setViewCrop(null)} className="text-stone-400 hover:text-stone-700">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs bg-stone-50 p-3 rounded-xl border border-stone-100">
              <div>
                <span className="text-stone-400">Planted Area:</span>
                <p className="font-bold text-stone-800 mt-0.5">{viewCrop.areaAcres} Acres</p>
              </div>
              <div>
                <span className="text-stone-400">Current Health:</span>
                <p className="font-bold text-emerald-700 mt-0.5">{viewCrop.health}</p>
              </div>
              <div>
                <span className="text-stone-400">Planting Date:</span>
                <p className="font-bold text-stone-800 mt-0.5">{viewCrop.plantingDate}</p>
              </div>
              <div>
                <span className="text-stone-400">Est. Harvest:</span>
                <p className="font-bold text-stone-800 mt-0.5">{viewCrop.targetHarvestDate}</p>
              </div>
            </div>

            <div className="text-xs space-y-1">
              <span className="font-semibold text-stone-800">Latest Field Diagnosis:</span>
              <p className="text-stone-600 bg-stone-50 p-2.5 rounded-lg border border-stone-100 leading-relaxed">
                {viewCrop.lastDiagnosis || 'No active pathological issues detected.'}
              </p>
            </div>

            {viewCrop.notes && (
              <div className="text-xs space-y-1">
                <span className="font-semibold text-stone-800">Agronomic Notes:</span>
                <p className="text-stone-600 bg-stone-50 p-2.5 rounded-lg border border-stone-100 leading-relaxed">
                  {viewCrop.notes}
                </p>
              </div>
            )}

            <div className="pt-2 flex justify-between items-center">
              {onNavigateToDiagnosis && (
                <button
                  onClick={() => {
                    setViewCrop(null);
                    onNavigateToDiagnosis();
                  }}
                  className="text-xs font-bold text-emerald-700 hover:underline"
                >
                  Scan Foliage with AI →
                </button>
              )}
              <button
                onClick={() => setViewCrop(null)}
                className="px-4 py-2 bg-stone-900 text-white rounded-xl text-xs font-semibold"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
