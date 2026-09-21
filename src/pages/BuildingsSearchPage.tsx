import React, { useState, useEffect, useMemo } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { 
  Search, 
  Filter, 
  MapPin, 
  Calendar, 
  Building2, 
  QrCode, 
  ArrowRight, 
  X, 
  SlidersHorizontal,
  LayoutGrid,
  ListFilter,
  CheckCircle2,
  AlertTriangle,
  RotateCcw
} from 'lucide-react';
import { storageService } from '../services/storage';
import { BuildingRecord, BuildingType, BuildingStatus } from '../types/building';
import { StatusBadge } from '../components/common/StatusBadge';
import { QRCodeModal } from '../components/common/QRCodeModal';

const BUILDING_TYPES: BuildingType[] = [
  'Residential',
  'Commercial',
  'Educational',
  'Healthcare',
  'Industrial',
  'Government'
];

const BUILDING_STATUSES: BuildingStatus[] = [
  'Good',
  'Attention Required',
  'Critical'
];

export const BuildingsSearchPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [buildings, setBuildings] = useState<BuildingRecord[]>([]);
  
  // Search & Filter state
  const [query, setQuery] = useState(searchParams.get('q') || '');
  const [selectedType, setSelectedType] = useState<string>(searchParams.get('type') || 'All');
  const [selectedStatus, setSelectedStatus] = useState<string>(searchParams.get('status') || 'All');
  const [selectedLocation, setSelectedLocation] = useState<string>('All');
  const [viewMode, setViewMode] = useState<'grid' | 'table'>('grid');

  // QR Modal target
  const [qrModalBuilding, setQrModalBuilding] = useState<BuildingRecord | null>(null);

  useEffect(() => {
    setBuildings(storageService.getBuildings());
  }, []);

  // Extract unique locations from data
  const locations = useMemo(() => {
    const locs = new Set(buildings.map(b => b.location.split(',')[0].trim()));
    return ['All', ...Array.from(locs)];
  }, [buildings]);

  // Filtered buildings
  const filteredBuildings = useMemo(() => {
    return buildings.filter(b => {
      // Query match (ID, Name, Location, Address)
      const q = query.trim().toLowerCase();
      const matchesQuery = !q || (
        b.id.toLowerCase().includes(q) ||
        b.name.toLowerCase().includes(q) ||
        b.location.toLowerCase().includes(q) ||
        b.address.toLowerCase().includes(q) ||
        b.type.toLowerCase().includes(q)
      );

      // Type match
      const matchesType = selectedType === 'All' || b.type === selectedType;

      // Status match
      const matchesStatus = selectedStatus === 'All' || b.status === selectedStatus;

      // Location match
      const matchesLocation = selectedLocation === 'All' || b.location.toLowerCase().includes(selectedLocation.toLowerCase());

      return matchesQuery && matchesType && matchesStatus && matchesLocation;
    });
  }, [buildings, query, selectedType, selectedStatus, selectedLocation]);

  const handleResetFilters = () => {
    setQuery('');
    setSelectedType('All');
    setSelectedStatus('All');
    setSelectedLocation('All');
  };

  const hasActiveFilters = query.trim() !== '' || selectedType !== 'All' || selectedStatus !== 'All' || selectedLocation !== 'All';

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Top Title & Quick Action Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-6 border-b border-slate-200 gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Public Buildings Registry
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Search verified digital identities, structural inspection histories, and compliance ledgers
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Link
            to="/admin/add-building"
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-slate-700 bg-white hover:bg-slate-50 border border-slate-300 rounded shadow-2xs transition-colors"
          >
            <span>Register New Building</span>
          </Link>
        </div>
      </div>

      {/* Search Input Bar */}
      <div className="bg-white rounded-lg border border-slate-200 p-4 shadow-sm mb-6 space-y-4">
        <div className="relative">
          <Search className="w-5 h-5 text-slate-400 absolute left-3.5 top-3" />
          <input
            type="text"
            placeholder="Search by Building ID (e.g. BLD-0001), building name, city, address, or type..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="w-full pl-11 pr-10 py-2.5 bg-slate-50 border border-slate-300 rounded-md text-sm text-slate-900 placeholder:text-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-transparent transition-colors"
          />
          {query && (
            <button
              onClick={() => setQuery('')}
              className="absolute right-3 top-2.5 text-slate-400 hover:text-slate-600 p-1"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Filter Controls Row */}
        <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-4 text-xs">
          {/* Building Types Pills */}
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-slate-500 font-medium mr-1 flex items-center gap-1">
              <Filter className="w-3.5 h-3.5" />
              Type:
            </span>
            <button
              onClick={() => setSelectedType('All')}
              className={`px-2.5 py-1 rounded-md font-medium transition-colors ${
                selectedType === 'All'
                  ? 'bg-blue-700 text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              All Types
            </button>
            {BUILDING_TYPES.map(type => (
              <button
                key={type}
                onClick={() => setSelectedType(type)}
                className={`px-2.5 py-1 rounded-md font-medium transition-colors ${
                  selectedType === type
                    ? 'bg-blue-700 text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {type}
              </button>
            ))}
          </div>

          {/* Status Filter & Location Select */}
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-1.5">
              <span className="text-slate-500 font-medium">Status:</span>
              <select
                value={selectedStatus}
                onChange={e => setSelectedStatus(e.target.value)}
                className="bg-slate-50 border border-slate-300 rounded px-2.5 py-1 text-xs text-slate-800 font-medium focus:outline-none focus:ring-1 focus:ring-blue-600"
              >
                <option value="All">All Statuses</option>
                {BUILDING_STATUSES.map(st => (
                  <option key={st} value={st}>{st}</option>
                ))}
              </select>
            </div>

            <div className="flex items-center gap-1.5">
              <span className="text-slate-500 font-medium">City:</span>
              <select
                value={selectedLocation}
                onChange={e => setSelectedLocation(e.target.value)}
                className="bg-slate-50 border border-slate-300 rounded px-2.5 py-1 text-xs text-slate-800 font-medium focus:outline-none focus:ring-1 focus:ring-blue-600"
              >
                {locations.map(loc => (
                  <option key={loc} value={loc}>{loc === 'All' ? 'All Locations' : loc}</option>
                ))}
              </select>
            </div>

            {hasActiveFilters && (
              <button
                onClick={handleResetFilters}
                className="inline-flex items-center gap-1 text-slate-500 hover:text-slate-800 underline font-medium"
              >
                <RotateCcw className="w-3 h-3" />
                Reset
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Results Header: Count & View Switcher */}
      <div className="flex items-center justify-between mb-4 text-xs text-slate-500">
        <div>
          Showing <span className="font-semibold text-slate-800 font-mono">{filteredBuildings.length}</span> of {buildings.length} registered buildings
        </div>

        <div className="flex items-center gap-1 bg-slate-100 p-0.5 rounded border border-slate-200">
          <button
            onClick={() => setViewMode('grid')}
            className={`p-1.5 rounded ${viewMode === 'grid' ? 'bg-white text-blue-700 shadow-2xs font-semibold' : 'text-slate-600 hover:text-slate-900'}`}
            title="Grid View"
          >
            <LayoutGrid className="w-4 h-4" />
          </button>
          <button
            onClick={() => setViewMode('table')}
            className={`p-1.5 rounded ${viewMode === 'table' ? 'bg-white text-blue-700 shadow-2xs font-semibold' : 'text-slate-600 hover:text-slate-900'}`}
            title="Table View"
          >
            <ListFilter className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Results Content */}
      {filteredBuildings.length === 0 ? (
        <div className="bg-white rounded-lg border border-slate-200 p-12 text-center shadow-sm">
          <Building2 className="w-12 h-12 text-slate-300 mx-auto mb-3" />
          <h3 className="text-base font-bold text-slate-900">
            No matching building records found
          </h3>
          <p className="text-xs text-slate-500 max-w-sm mx-auto mt-1 mb-4">
            Try adjusting your search query, clearing filters, or searching by full Building ID like "BLD-0001".
          </p>
          <button
            onClick={handleResetFilters}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-blue-700 bg-blue-50 border border-blue-200 rounded hover:bg-blue-100 transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset All Search Filters</span>
          </button>
        </div>
      ) : viewMode === 'grid' ? (
        /* Grid Cards View */
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredBuildings.map((building) => (
            <div
              key={building.id}
              className="bg-white rounded-lg border border-slate-200 p-5 shadow-sm hover:border-blue-400 hover:shadow-md transition-all flex flex-col justify-between"
            >
              <div>
                {/* Header Strip */}
                <div className="flex items-center justify-between gap-2 mb-3">
                  <span className="font-mono text-xs font-bold text-blue-700 bg-blue-50 px-2 py-0.5 rounded border border-blue-200">
                    {building.id}
                  </span>
                  <StatusBadge status={building.status} size="sm" />
                </div>

                {/* Building Name */}
                <Link
                  to={`/building/${building.id}`}
                  className="block text-base font-bold text-slate-900 hover:text-blue-700 transition-colors mb-1"
                >
                  {building.name}
                </Link>

                {/* Location */}
                <p className="text-xs text-slate-500 flex items-center gap-1 mb-4">
                  <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                  <span className="truncate">{building.address}, {building.location}</span>
                </p>

                {/* Metrics Box */}
                <div className="bg-slate-50 rounded p-3 text-xs space-y-1.5 border border-slate-100">
                  <div className="flex justify-between">
                    <span className="text-slate-500">Building Type:</span>
                    <span className="font-medium text-slate-800">{building.type}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Year Built:</span>
                    <span className="font-mono text-slate-800">{building.constructionYear} ({new Date().getFullYear() - building.constructionYear} yrs)</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Current Condition:</span>
                    <span className="font-semibold text-slate-800">{building.condition}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Last Inspection:</span>
                    <span className="font-mono text-slate-800">{building.lastInspection}</span>
                  </div>
                  <div className="flex justify-between pt-1 border-t border-slate-200/60">
                    <span className="text-slate-500">Structural Health:</span>
                    <span className="font-mono font-bold text-slate-900">{building.structuralHealthScore}/100</span>
                  </div>
                </div>
              </div>

              {/* Bottom Actions */}
              <div className="mt-5 pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                <button
                  onClick={() => setQrModalBuilding(building)}
                  className="inline-flex items-center gap-1 text-xs text-slate-600 hover:text-slate-900 px-2 py-1 rounded hover:bg-slate-100 transition-colors"
                  title="View & Download QR Plaque"
                >
                  <QrCode className="w-3.5 h-3.5 text-blue-700" />
                  <span>QR Plaque</span>
                </button>

                <Link
                  to={`/building/${building.id}`}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-blue-700 hover:text-blue-800"
                >
                  <span>View Full Profile</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      ) : (
        /* Table View */
        <div className="bg-white rounded-lg border border-slate-200 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200 text-left text-xs">
              <thead className="bg-slate-50 text-slate-600 font-semibold uppercase tracking-wider text-[11px]">
                <tr>
                  <th scope="col" className="px-6 py-3">Building ID</th>
                  <th scope="col" className="px-6 py-3">Building Name</th>
                  <th scope="col" className="px-6 py-3">Type</th>
                  <th scope="col" className="px-6 py-3">Location</th>
                  <th scope="col" className="px-6 py-3">Year Built</th>
                  <th scope="col" className="px-6 py-3">Health Score</th>
                  <th scope="col" className="px-6 py-3">Status</th>
                  <th scope="col" className="px-6 py-3">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 bg-white">
                {filteredBuildings.map((building) => (
                  <tr key={building.id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className="font-mono text-xs font-bold text-blue-700 bg-blue-50 px-2 py-0.5 rounded border border-blue-200">
                        {building.id}
                      </span>
                    </td>
                    <td className="px-6 py-4 font-bold text-slate-900">
                      <Link to={`/building/${building.id}`} className="hover:text-blue-700">
                        {building.name}
                      </Link>
                    </td>
                    <td className="px-6 py-4 text-slate-700">
                      {building.type}
                    </td>
                    <td className="px-6 py-4 text-slate-500">
                      {building.location}
                    </td>
                    <td className="px-6 py-4 font-mono text-slate-700">
                      {building.constructionYear}
                    </td>
                    <td className="px-6 py-4 font-mono font-bold text-slate-900">
                      {building.structuralHealthScore}/100
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <StatusBadge status={building.status} size="sm" />
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center gap-3">
                        <button
                          onClick={() => setQrModalBuilding(building)}
                          className="text-slate-500 hover:text-slate-800"
                          title="QR Plaque"
                        >
                          <QrCode className="w-4 h-4 text-blue-700" />
                        </button>
                        <Link
                          to={`/building/${building.id}`}
                          className="font-semibold text-blue-700 hover:text-blue-800 inline-flex items-center gap-1"
                        >
                          <span>Open</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </Link>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* QR Modal when clicked */}
      {qrModalBuilding && (
        <QRCodeModal
          building={qrModalBuilding}
          isOpen={true}
          onClose={() => setQrModalBuilding(null)}
        />
      )}
    </div>
  );
};
