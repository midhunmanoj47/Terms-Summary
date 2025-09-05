import React from 'react';
import { motion } from 'framer-motion';
import { Loader2, CheckCircle } from 'lucide-react';
import type { AnalysisProgress } from '@/types/analysis';

interface ProgressIndicatorProps {
  progress: AnalysisProgress;
}

const ProgressIndicator: React.FC<ProgressIndicatorProps> = ({ progress }) => {
  const steps = [
    { key: 'preprocessing', label: 'Preprocessing', description: 'Preparing document for analysis' },
    { key: 'detecting', label: 'Detection', description: 'Identifying document type' },
    { key: 'analyzing', label: 'AI Analysis', description: 'Analyzing content with AI' },
    { key: 'calculating', label: 'Risk Assessment', description: 'Calculating risk scores' },
    { key: 'finalizing', label: 'Finalizing', description: 'Preparing results' }
  ];

  const currentStepIndex = steps.findIndex(step => step.key === progress.step);
  const progressPercentage = progress.progress;

  return (
    <div className="bg-gray-900/50 backdrop-blur-xl rounded-2xl border border-gray-700/50 p-6">
      <div className="space-y-6">
        {/* Overall Progress Bar */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold text-white">Analyzing Document</h3>
            <span className="text-sm text-gray-400">{progressPercentage}%</span>
          </div>
          <div className="w-full bg-gray-700/50 rounded-full h-2">
            <motion.div
              className="bg-gradient-to-r from-blue-500 to-purple-500 h-2 rounded-full"
              initial={{ width: 0 }}
              animate={{ width: `${progressPercentage}%` }}
              transition={{ duration: 0.5, ease: "easeOut" }}
            />
          </div>
          <p className="text-sm text-gray-300">{progress.message}</p>
        </div>

        {/* Step Indicators */}
        <div className="space-y-3">
          {steps.map((step, index) => {
            const isCompleted = index < currentStepIndex;
            const isCurrent = index === currentStepIndex;
            const isUpcoming = index > currentStepIndex;

            return (
              <motion.div
                key={step.key}
                className={`flex items-center gap-3 p-3 rounded-lg transition-all duration-300 ${
                  isCurrent 
                    ? 'bg-blue-500/10 border border-blue-500/30' 
                    : isCompleted 
                    ? 'bg-green-500/10 border border-green-500/30' 
                    : 'bg-gray-800/30 border border-gray-700/30'
                }`}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.1 }}
              >
                <div className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center ${
                  isCurrent 
                    ? 'bg-blue-500/20 text-blue-400' 
                    : isCompleted 
                    ? 'bg-green-500/20 text-green-400' 
                    : 'bg-gray-700/50 text-gray-500'
                }`}>
                  {isCompleted ? (
                    <CheckCircle className="h-4 w-4" />
                  ) : isCurrent ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <span className="text-xs font-medium">{index + 1}</span>
                  )}
                </div>
                <div className="flex-1">
                  <div className={`font-medium ${
                    isCurrent ? 'text-blue-300' : isCompleted ? 'text-green-300' : 'text-gray-400'
                  }`}>
                    {step.label}
                  </div>
                  <div className="text-sm text-gray-500">{step.description}</div>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default ProgressIndicator;