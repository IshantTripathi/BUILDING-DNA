import React from 'react';
import { Link } from 'react-router-dom';
import { 
  Building2, 
  Layers, 
  FileWarning, 
  CheckCircle2, 
  Globe2, 
  ShieldCheck, 
  Sparkles,
  ArrowRight,
  Target,
  Wrench,
  FileSpreadsheet,
  AlertCircle
} from 'lucide-react';

export const AboutPage: React.FC = () => {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-12">
      {/* Header */}
      <div className="border-b border-slate-200 pb-8 text-center sm:text-left">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-50 border border-blue-200 text-xs font-semibold text-blue-700 mb-3">
          <span>Civic Infrastructure Framework</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
          About Building DNA
        </h1>
        <p className="text-base text-slate-600 mt-2 max-w-2xl leading-relaxed">
          Standardizing the digital lifecycle identity of buildings to create safer, more accountable, and transparent cities.
        </p>
      </div>

      {/* The Problem & Our Solution Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* The Problem */}
        <div className="bg-white rounded-lg border border-slate-200 p-6 shadow-sm space-y-3">
          <div className="w-10 h-10 rounded bg-rose-50 border border-rose-200 flex items-center justify-center text-rose-600 mb-2">
            <FileWarning className="w-5 h-5" />
          </div>
          <h2 className="text-lg font-bold text-slate-900">
            The Problem: Fragmented Records
          </h2>
          <p className="text-xs text-slate-600 leading-relaxed">
            In most cities worldwide, critical building data is scattered across physical paper archives, disconnected municipal departments, private contractor files, and historical deeds.
          </p>
          <ul className="space-y-2 text-xs text-slate-600 pt-2 border-t border-slate-100">
            <li className="flex items-start gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-rose-500 mt-1.5 shrink-0"></span>
              <span>Renovations and structural alterations are frequently undocumented.</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-rose-500 mt-1.5 shrink-0"></span>
              <span>Periodic safety audits and life safety clearances are difficult for residents or buyers to verify.</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-rose-500 mt-1.5 shrink-0"></span>
              <span>Emergency responders and municipal engineers lack instant access to structural blueprints during hazards.</span>
            </li>
          </ul>
        </div>

        {/* Our Solution */}
        <div className="bg-white rounded-lg border border-slate-200 p-6 shadow-sm space-y-3">
          <div className="w-10 h-10 rounded bg-blue-50 border border-blue-200 flex items-center justify-center text-blue-700 mb-2">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <h2 className="text-lg font-bold text-slate-900">
            Our Solution: Unified Digital Lifecycle
          </h2>
          <p className="text-xs text-slate-600 leading-relaxed">
            Building DNA assigns each building a permanent, unique <strong>Building ID</strong> paired with an on-site physical QR code plaque, unlocking a centralized public digital profile.
          </p>
          <ul className="space-y-2 text-xs text-slate-600 pt-2 border-t border-slate-100">
            <li className="flex items-start gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-blue-600 mt-1.5 shrink-0"></span>
              <span>Full chronological history from planning sanction and completion to current occupancy.</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-blue-600 mt-1.5 shrink-0"></span>
              <span>Verifiable records of structural audits, fire inspections, and corrective orders.</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-blue-600 mt-1.5 shrink-0"></span>
              <span>Transparent maintenance ledgers preventing deferred maintenance disasters.</span>
            </li>
          </ul>
        </div>
      </div>

      {/* UN Sustainable Development Goal 9 Section */}
      <div className="bg-slate-50 rounded-lg border border-slate-200 p-6 sm:p-8 space-y-6">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded bg-blue-700 text-white flex items-center justify-center font-bold text-sm">
            SDG 9
          </div>
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              Alignment with UN Sustainable Development Goal 9
            </h2>
            <p className="text-xs text-slate-500">
              Industry, Innovation, and Infrastructure
            </p>
          </div>
        </div>

        <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
          Target 9.1 of the UN SDGs mandates developing quality, reliable, sustainable, and resilient infrastructure. Building DNA contributes directly to this vision by operationalizing transparent infrastructure tracking:
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
          <div className="p-4 bg-white rounded border border-slate-200">
            <div className="font-bold text-slate-900 mb-1">
              • Better Maintenance Planning
            </div>
            <p className="text-slate-600">
              Preventing premature structural degradation by turning periodic checks into transparent, accountable public records.
            </p>
          </div>

          <div className="p-4 bg-white rounded border border-slate-200">
            <div className="font-bold text-slate-900 mb-1">
              • Sustainable Urban Development
            </div>
            <p className="text-slate-600">
              Extending building lifespans through timely retrofitting and continuous monitoring rather than premature demolition.
            </p>
          </div>

          <div className="p-4 bg-white rounded border border-slate-200">
            <div className="font-bold text-slate-900 mb-1">
              • Public Accountability & Innovation
            </div>
            <p className="text-slate-600">
              Enabling citizens, tenants, and civil engineers to inspect physical plaques and verify building health on any smartphone.
            </p>
          </div>

          <div className="p-4 bg-white rounded border border-slate-200">
            <div className="font-bold text-slate-900 mb-1">
              • Digital Transformation of Municipal Governance
            </div>
            <p className="text-slate-600">
              Replacing paper silos with open, standardized infrastructure records ready for smart city integration.
            </p>
          </div>
        </div>
      </div>

      {/* Demo Mode & Prototype Assessment Notice (Section 25 from Prompt) */}
      <div className="bg-white rounded-lg border border-slate-200 p-6 shadow-sm space-y-3">
        <div className="flex items-center gap-2 text-slate-900 font-bold text-sm">
          <AlertCircle className="w-4 h-4 text-blue-700" />
          <span>Prototype Demonstration Disclaimer</span>
        </div>
        <p className="text-xs text-slate-600 leading-relaxed">
          “Building DNA is a prototype concept developed for demonstration purposes. Data shown in Demo Mode is fictional.”
        </p>
        <p className="text-xs text-slate-500 leading-relaxed">
          All entities, municipal names, structural audit records, and composite health scores are simulated demonstration artifacts to showcase platform capability and workflow architecture. No legal or certified structural liability is implied.
        </p>
      </div>

      {/* Navigation CTA */}
      <div className="pt-4 flex flex-col sm:flex-row items-center justify-between gap-4 border-t border-slate-200">
        <Link
          to="/buildings"
          className="inline-flex items-center gap-2 text-xs font-semibold text-blue-700 hover:text-blue-800"
        >
          <span>Explore Public Building Registry</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>

        <Link
          to="/admin"
          className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700 hover:text-slate-900"
        >
          <span>Open Municipal Admin Console</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>
    </div>
  );
};
