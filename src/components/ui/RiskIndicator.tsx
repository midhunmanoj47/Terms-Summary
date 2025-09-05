import React from 'react';
import { motion } from 'framer-motion';
import { AlertTriangle, Shield, CheckCircle } from 'lucide-react';
import type { RiskAssessment } from '@/types/analysis';

interface RiskIndicatorProps {
  riskAssessment: RiskAssessment;
}

const RiskIndicator: React.FC<RiskIndicatorProps> = ({ riskAssessment }) => {
  const getRiskConfig = (level: string) => {
    switch (level) {
      case 'high':
        return {
          color: 'text-red-400',
          bg: 'bg-red-500/20 border-red-500/30',
          icon: AlertTriangle,
          label: 'High Risk',
          description: 'Significant concerns identified'
        };
      case 'medium':
        return {
          color: 'text-yellow-400',
          bg: 'bg-yellow-500/20 border-yellow-500/30',
          icon: Shield,
          label: 'Medium Risk',
          description: 'Some concerns to review'
        };
      case 'low':
        return {
          color: 'text-green-400',
          bg: 'bg-green-500/20 border-green-500/30',
          icon: CheckCircle,
          label: 'Low Risk',
          description: 'Relatively standard terms'
        };
      default:
        return {
          color: 'text-gray-400',
          bg: 'bg-gray-500/20 border-gray-500/30',
          icon: Shield,
          label: 'Unknown Risk',
          description: 'Unable to assess'
        };
    }
  };

  const config = getRiskConfig(riskAssessment.level);
  const Icon = config.icon;

  return (
    <motion.div 
      className={`rounded-2xl border p-6 ${config.bg}`}
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.3 }}
    >
      <div className="space-y-4">
        {/* Risk Level Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className={`p-2 rounded-lg ${config.bg}`}>
              <Icon className={`h-5 w-5 ${config.color}`} />
            </div>
            <div>
              <h3 className={`text-lg font-semibold ${config.color}`}>
                {config.label}
              </h3>
              <p className="text-sm text-gray-400">{config.description}</p>
            </div>
          </div>
          <div className={`px-3 py-1 rounded-full text-sm font-medium ${config.bg} ${config.color}`}>
            Score: {riskAssessment.score}/100
          </div>
        </div>

        {/* Risk Factors */}
        {riskAssessment.factors.length > 0 && (
          <div className="space-y-2">
            <h4 className="text-sm font-medium text-gray-300">Risk Factors:</h4>
            <ul className="space-y-1">
              {riskAssessment.factors.map((factor, index) => (
                <li key={index} className="flex items-start gap-2">
                  <div className={`w-1.5 h-1.5 rounded-full mt-2 flex-shrink-0 ${config.color.replace('text-', 'bg-')}`}></div>
                  <span className="text-sm text-gray-300">{factor}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Recommendation */}
        <div className="pt-3 border-t border-gray-700/50">
          <h4 className="text-sm font-medium text-gray-300 mb-2">Recommendation:</h4>
          <p className="text-sm text-gray-400 leading-relaxed">
            {riskAssessment.recommendation}
          </p>
        </div>
      </div>
    </motion.div>
  );
};

export default RiskIndicator;