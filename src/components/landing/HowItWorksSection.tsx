import React from 'react';
import { QrCode, FileSpreadsheet, Eye, BarChart3, ArrowRight } from 'lucide-react';

export const HowItWorksSection: React.FC = () => {
  const steps = [
    {
      num: '01',
      title: 'Identify',
      subtitle: 'Give every building a unique Building ID.',
      description: 'Each property receives an immutable alphanumeric registry code and a physical or digital QR plaque affixed to the structure.',
      icon: QrCode
    },
    {
      num: '02',
      title: 'Record',
      subtitle: 'Store construction, approval, renovation and maintenance information.',
      description: 'Historical blueprints, municipal sanctions, structural drawings, and contractor specifications are linked to the digital record.',
      icon: FileSpreadsheet
    },
    {
      num: '03',
      title: 'Monitor',
      subtitle: 'Keep inspection and structural records updated over time.',
      description: 'Periodic civil audits, life safety drills, non-destructive concrete tests, and urgent maintenance logs are timestamped.',
      icon: Eye
    },
    {
      num: '04',
      title: 'Analyze',
      subtitle: 'Use the collected information to understand building condition and maintenance needs.',
      description: 'Evaluate structural aging curves, forecast preventive interventions, and assess safety risk profiles for municipal oversight.',
      icon: BarChart3
    }
  ];

  return (
    <section id="how-it-works" className="py-20 bg-slate-100/70 border-y border-slate-200 scroll-mt-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-14">
          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-blue-50 text-blue-700 text-xs font-semibold uppercase tracking-wider border border-blue-200 mb-3">
            Civic Architecture
          </div>
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
            How Building DNA Works
          </h2>
          <p className="text-sm text-slate-600 mt-2 leading-relaxed">
            A four-tier operational lifecycle framework designed for municipalities, property developers, structural auditors, and building occupants.
          </p>
        </div>

        {/* 4-Step Horizontal Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {steps.map((step, idx) => {
            const Icon = step.icon;
            return (
              <div 
                key={step.num}
                className="bg-white rounded-lg border border-slate-200 p-6 shadow-sm flex flex-col justify-between hover:border-slate-300 transition-colors"
              >
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <span className="font-mono text-xs font-bold text-blue-700 bg-blue-50 px-2 py-1 rounded border border-blue-100">
                      {step.num}
                    </span>
                    <div className="w-8 h-8 rounded bg-slate-50 border border-slate-200 flex items-center justify-center text-slate-700">
                      <Icon className="w-4 h-4 text-blue-700" />
                    </div>
                  </div>

                  <h3 className="text-base font-bold text-slate-900 mb-1">
                    {step.title}
                  </h3>
                  <p className="text-xs font-semibold text-slate-700 mb-2 leading-snug">
                    {step.subtitle}
                  </p>
                  <p className="text-xs text-slate-500 leading-relaxed">
                    {step.description}
                  </p>
                </div>

                <div className="mt-6 pt-3 border-t border-slate-100 flex items-center text-[11px] text-slate-400">
                  <span>Step {idx + 1} of 4</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
