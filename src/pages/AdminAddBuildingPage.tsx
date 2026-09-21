import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { 
  Building2, 
  ArrowLeft, 
  CheckCircle2, 
  AlertCircle, 
  QrCode,
  FileCheck,
  ArrowRight
} from 'lucide-react';
import { buildingService } from '../services/buildingService';
import { BuildingType, BuildingCondition } from '../types/building';

export const AdminAddBuildingPage: React.FC = () => {
  const navigate = useNavigate();
  const [nextId, setNextId] = useState('');

  // Form states
  const [name, setName] = useState('');
  const [type, setType] = useState<BuildingType>('Commercial');
  const [address, setAddress] = useState('');
  const [city, setCity] = useState('');
  const [constructionYear, setConstructionYear] = useState<number | ''>(2015);
  const [approvalYear, setApprovalYear] = useState<number | ''>(2013);
  const [completionYear, setCompletionYear] = useState<number | ''>(2015);
  const [floors, setFloors] = useState<number | ''>(5);
  const [owner, setOwner] = useState('');
  const [lastRenovation, setLastRenovation] = useState<number | ''>('');
  const [lastInspection, setLastInspection] = useState(new Date().toISOString().split('T')[0]);
  const [condition, setCondition] = useState<BuildingCondition>('Good');
  const [description, setDescription] = useState('');
  const [occupancyPermitNumber, setOccupancyPermitNumber] = useState('');
  const [totalAreaSqFt, setTotalAreaSqFt] = useState<number | ''>('');

  // Status & Feedback
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [registeredBuildingId, setRegisteredBuildingId] = useState<string | null>(null);

  useEffect(() => {
    setNextId(buildingService.getNextId());
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    // Validations
    if (!name.trim()) {
      setError('Building Name is required.');
      return;
    }
    if (!address.trim()) {
      setError('Street address is required.');
      return;
    }
    if (!city.trim()) {
      setError('City / municipality location is required.');
      return;
    }
    if (!owner.trim()) {
      setError('Owner or Sanctioning Authority is required.');
      return;
    }
    if (!description.trim()) {
      setError('A concise structural description is required.');
      return;
    }
    if (!constructionYear || !approvalYear || !completionYear || !floors) {
      setError('Please provide valid years and floor counts.');
      return;
    }

    setIsSubmitting(true);

    try {
      const created = buildingService.create({
        name: name.trim(),
        type,
        location: city.trim(),
        address: address.trim(),
        constructionYear: Number(constructionYear),
        approvalYear: Number(approvalYear),
        completionYear: Number(completionYear),
        floors: Number(floors),
        owner: owner.trim(),
        lastRenovation: lastRenovation ? Number(lastRenovation) : null,
        lastInspection: lastInspection || new Date().toISOString().split('T')[0],
        condition,
        description: description.trim(),
        occupancyPermitNumber: occupancyPermitNumber.trim() || undefined,
        totalAreaSqFt: totalAreaSqFt ? Number(totalAreaSqFt) : undefined
      });

      setRegisteredBuildingId(created.id);
      setIsSubmitting(false);
    } catch (err) {
      console.error(err);
      setError('An error occurred while saving the building record. Please retry.');
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-6 border-b border-slate-200 gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Link to="/buildings" className="text-xs text-slate-500 hover:text-slate-900 flex items-center gap-1 font-medium">
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Building Registry</span>
            </Link>
            <span className="text-slate-300">/</span>
            <span className="text-xs font-semibold text-blue-700">New Registration</span>
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Register Building Record
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Issue an official digital infrastructure record, generate a QR verification plaque, and initialize lifecycle audit tracking
          </p>
        </div>

        {nextId && !registeredBuildingId && (
          <div className="bg-slate-50 border border-slate-200 rounded p-3 text-right shrink-0">
            <span className="text-[10px] uppercase font-bold text-slate-500 tracking-wider block">Assigned Building ID</span>
            <span className="font-mono text-base font-bold text-slate-900">{nextId}</span>
          </div>
        )}
      </div>

      {/* Success Modal / Banner State after submission */}
      {registeredBuildingId ? (
        <div className="bg-white rounded-lg border-2 border-emerald-500 p-8 text-center shadow-md animate-in fade-in zoom-in-95 duration-200 space-y-6">
          <div className="w-16 h-16 bg-emerald-100 text-emerald-700 rounded-full flex items-center justify-center mx-auto">
            <CheckCircle2 className="w-10 h-10" />
          </div>

          <div className="space-y-2">
            <h2 className="text-2xl font-extrabold text-slate-900">
              Building Successfully Registered!
            </h2>
            <p className="text-sm text-slate-600 max-w-md mx-auto">
              Digital identity record minted, QR verification plaque generated, and baseline lifecycle timeline initialized.
            </p>
          </div>

          <div className="inline-block p-4 bg-slate-50 rounded-lg border border-slate-200 font-mono">
            <div className="text-xs text-slate-500 uppercase tracking-wider font-semibold">
              Official Identifier
            </div>
            <div className="text-2xl font-black text-blue-700 mt-1">
              {registeredBuildingId}
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-4 border-t border-slate-100">
            <Link
              to={`/building/${registeredBuildingId}`}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 text-sm font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded shadow-sm transition-colors"
            >
              <span>View Building Profile & QR Plaque</span>
              <ArrowRight className="w-4 h-4" />
            </Link>

            <button
              onClick={() => {
                setRegisteredBuildingId(null);
                setName('');
                setAddress('');
                setCity('');
                setOwner('');
                setDescription('');
                setNextId(buildingService.getNextId());
              }}
              className="w-full sm:w-auto px-4 py-3 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 border border-slate-300 rounded transition-colors"
            >
              Register Another Building
            </button>
          </div>
        </div>
      ) : (
        /* Registration Form */
        <form onSubmit={handleSubmit} className="bg-white rounded-lg border border-slate-200 p-6 sm:p-8 shadow-sm space-y-6 text-xs">
          {error && (
            <div className="p-4 bg-rose-50 border border-rose-200 text-rose-800 rounded flex items-center gap-2 text-xs">
              <AlertCircle className="w-4 h-4 shrink-0 text-rose-600" />
              <span className="font-medium">{error}</span>
            </div>
          )}

          {/* Section 1: Basic Identity */}
          <div className="space-y-4">
            <h3 className="text-sm font-bold text-slate-900 border-b pb-2 uppercase tracking-wider text-blue-900 flex items-center gap-2">
              <Building2 className="w-4 h-4 text-blue-700" />
              <span>1. Property Identification & Classification</span>
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="sm:col-span-2">
                <label className="block font-semibold text-slate-800 mb-1">
                  Building / Facility Name *
                </label>
                <input
                  type="text"
                  placeholder="e.g. Apex Biotech Research Centre"
                  value={name}
                  onChange={e => setName(e.target.value)}
                  required
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded focus:bg-white focus:ring-1 focus:ring-blue-600 focus:border-blue-600 text-slate-900 font-medium"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-800 mb-1">
                  Building Type *
                </label>
                <select
                  value={type}
                  onChange={e => setType(e.target.value as BuildingType)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded focus:bg-white focus:ring-1 focus:ring-blue-600 focus:border-blue-600 text-slate-900 font-medium"
                >
                  <option value="Commercial">Commercial</option>
                  <option value="Residential">Residential</option>
                  <option value="Educational">Educational</option>
                  <option value="Healthcare">Healthcare</option>
                  <option value="Industrial">Industrial</option>
                  <option value="Government">Government</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block font-semibold text-slate-800 mb-1">
                  Street Address / Plot Details *
                </label>
                <input
                  type="text"
                  placeholder="e.g. Plot 18, Phase 2, Industrial Corridor"
                  value={address}
                  onChange={e => setAddress(e.target.value)}
                  required
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded focus:bg-white focus:ring-1 focus:ring-blue-600 focus:border-blue-600 text-slate-900 font-medium"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-800 mb-1">
                  City & State / Territory *
                </label>
                <input
                  type="text"
                  placeholder="e.g. Noida, Uttar Pradesh"
                  value={city}
                  onChange={e => setCity(e.target.value)}
                  required
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded focus:bg-white focus:ring-1 focus:ring-blue-600 focus:border-blue-600 text-slate-900 font-medium"
                />
              </div>
            </div>

            <div>
              <label className="block font-semibold text-slate-800 mb-1">
                Owner / Managing Authority / Trust *
              </label>
              <input
                type="text"
                placeholder="e.g. Apex Biotech Assets Ltd / Municipal Corporation"
                value={owner}
                onChange={e => setOwner(e.target.value)}
                required
                className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded focus:bg-white focus:ring-1 focus:ring-blue-600 focus:border-blue-600 text-slate-900 font-medium"
              />
            </div>
          </div>

          {/* Section 2: Architectural & Engineering Specifications */}
          <div className="space-y-4 pt-4 border-t border-slate-200">
            <h3 className="text-sm font-bold text-slate-900 border-b pb-2 uppercase tracking-wider text-blue-900 flex items-center gap-2">
              <FileCheck className="w-4 h-4 text-blue-700" />
              <span>2. Architectural & Chronological Parameters</span>
            </h3>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              <div>
                <label className="block font-semibold text-slate-800 mb-1">
                  Approval Year *
                </label>
                <input
                  type="number"
                  placeholder="e.g. 2013"
                  value={approvalYear}
                  onChange={e => setApprovalYear(e.target.value === '' ? '' : Number(e.target.value))}
                  required
                  min="1900"
                  max={new Date().getFullYear() + 1}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded font-mono text-slate-900 font-medium"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-800 mb-1">
                  Construction Year *
                </label>
                <input
                  type="number"
                  placeholder="e.g. 2014"
                  value={constructionYear}
                  onChange={e => setConstructionYear(e.target.value === '' ? '' : Number(e.target.value))}
                  required
                  min="1900"
                  max={new Date().getFullYear()}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded font-mono text-slate-900 font-medium"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-800 mb-1">
                  Completion Year *
                </label>
                <input
                  type="number"
                  placeholder="e.g. 2015"
                  value={completionYear}
                  onChange={e => setCompletionYear(e.target.value === '' ? '' : Number(e.target.value))}
                  required
                  min="1900"
                  max={new Date().getFullYear()}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded font-mono text-slate-900 font-medium"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-800 mb-1">
                  Total Floors (Storeys) *
                </label>
                <input
                  type="number"
                  placeholder="e.g. 5"
                  value={floors}
                  onChange={e => setFloors(e.target.value === '' ? '' : Number(e.target.value))}
                  required
                  min="1"
                  max="150"
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded font-mono text-slate-900 font-medium"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block font-semibold text-slate-800 mb-1">
                  Last Major Renovation (Year)
                </label>
                <input
                  type="number"
                  placeholder="e.g. 2022 (leave blank if none)"
                  value={lastRenovation}
                  onChange={e => setLastRenovation(e.target.value === '' ? '' : Number(e.target.value))}
                  min="1900"
                  max={new Date().getFullYear()}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded font-mono text-slate-900 font-medium"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-800 mb-1">
                  Initial / Last Inspection Date *
                </label>
                <input
                  type="date"
                  value={lastInspection}
                  onChange={e => setLastInspection(e.target.value)}
                  required
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded text-slate-900 font-medium"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-800 mb-1">
                  Baseline Structural Condition *
                </label>
                <select
                  value={condition}
                  onChange={e => setCondition(e.target.value as BuildingCondition)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded text-slate-900 font-medium"
                >
                  <option value="Good">Good (Routine maintenance)</option>
                  <option value="Fair">Fair (Noticeable cosmetic wear)</option>
                  <option value="Poor">Poor (Remedial repairs required)</option>
                  <option value="Critical">Critical (Structural notice issued)</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block font-semibold text-slate-800 mb-1">
                  Total Built-up Area (Sq. Ft.)
                </label>
                <input
                  type="number"
                  placeholder="e.g. 45000"
                  value={totalAreaSqFt}
                  onChange={e => setTotalAreaSqFt(e.target.value === '' ? '' : Number(e.target.value))}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded font-mono text-slate-900 font-medium"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-800 mb-1">
                  Occupancy Sanction / Permit Ref No.
                </label>
                <input
                  type="text"
                  placeholder="e.g. GDA/OCC/2015/781"
                  value={occupancyPermitNumber}
                  onChange={e => setOccupancyPermitNumber(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded font-mono text-slate-900 font-medium"
                />
              </div>
            </div>

            <div>
              <label className="block font-semibold text-slate-800 mb-1">
                Structural & Functional Description *
              </label>
              <textarea
                rows={4}
                placeholder="Detail the structural framing (RCC / composite steel), envelope insulation, foundational aspects, and core operations..."
                value={description}
                onChange={e => setDescription(e.target.value)}
                required
                className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded focus:bg-white focus:ring-1 focus:ring-blue-600 focus:border-blue-600 text-slate-900 font-medium"
              />
            </div>
          </div>

          {/* Action Row */}
          <div className="pt-6 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="text-[11px] text-slate-500">
              * All marked fields are mandatory for statutory digital identity registration.
            </div>

            <div className="flex items-center gap-3 w-full sm:w-auto">
              <Link
                to="/buildings"
                className="w-full sm:w-auto text-center px-4 py-2.5 text-xs font-semibold text-slate-700 bg-white hover:bg-slate-100 border border-slate-300 rounded transition-colors"
              >
                Cancel
              </Link>
              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-2.5 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded shadow-sm transition-colors disabled:opacity-50"
              >
                {isSubmitting ? 'Registering Record...' : 'Register Building & Generate QR'}
              </button>
            </div>
          </div>
        </form>
      )}
    </div>
  );
};

export { AdminAddBuildingPage as NewBuildingPage };
