import React from 'react';
import { motion } from 'framer-motion';
import { FileText, Clock, BarChart3, AlertCircle } from 'lucide-react';

interface DocumentStatsProps {
  title: string;
  documentType: string;
  wordCount: number;
  estimatedReadTime: number;
  clarityScore: number;
}

const DocumentStats: React.FC<DocumentStatsProps> = ({
  title,
  documentType,
  wordCount,
  estimatedReadTime,
  clarityScore
}) => {
  const getClarityColor = (score: number) => {
    if (score >= 70) return 'text-green-400';
    if (score >= 40) return 'text-yellow-400';
    return 'text-red-400';
  };

  const getClarityBg = (score: number) => {
    if (score >= 70) return 'bg-green-500/20 border-green-500/30';
    if (score >= 40) return 'bg-yellow-500/20 border-yellow-500/30';
    return 'bg-red-500/20 border-red-500/30';
  };

  const stats = [
    {
      icon: FileText,
      label: 'Word Count',
      value: wordCount.toLocaleString(),
      color: 'text-blue-400'
    },
    {
      icon: Clock,
      label: 'Read Time',
      value: `${estimatedReadTime} min`,
      color: 'text-purple-400'
    },
    {
      icon: BarChart3,
      label: 'Clarity Score',
      value: `${clarityScore}/100`,
      color: getClarityColor(clarityScore)
    }
  ];

  return (
    <motion.div 
      className="bg-gray-900/50 backdrop-blur-xl rounded-2xl border border-gray-700/50 p-6"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
    >
      <div className="space-y-6">
        {/* Document Header */}
        <div className="space-y-2">
          <h2 className="text-2xl font-bold text-white">{title}</h2>
          <div className="flex items-center gap-2">
            <span className="px-3 py-1 bg-blue-500/20 text-blue-300 rounded-full text-sm font-medium border border-blue-500/30">
              {documentType}
            </span>
            <span className="text-gray-400 text-sm">Analysis completed</span>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {stats.map((stat, index) => {
            const Icon = stat.icon;
            return (
              <motion.div
                key={stat.label}
                className="bg-gray-800/30 rounded-lg p-4 border border-gray-700/30"
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.3, delay: index * 0.1 }}
              >
                <div className="flex items-center gap-3">
                  <div className={`p-2 rounded-lg bg-gray-700/50`}>
                    <Icon className={`h-4 w-4 ${stat.color}`} />
                  </div>
                  <div>
                    <div className="text-sm text-gray-400">{stat.label}</div>
                    <div className={`text-lg font-semibold ${stat.color}`}>
                      {stat.value}
                    </div>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>

        {/* Clarity Score Details */}
        <div className={`p-4 rounded-lg border ${getClarityBg(clarityScore)}`}>
          <div className="flex items-center gap-2 mb-2">
            <AlertCircle className={`h-4 w-4 ${getClarityColor(clarityScore)}`} />
            <span className={`font-medium ${getClarityColor(clarityScore)}`}>
              Readability Assessment
            </span>
          </div>
          <p className="text-sm text-gray-300">
            {clarityScore >= 70 
              ? 'This document is relatively easy to understand with clear language.'
              : clarityScore >= 40
              ? 'This document contains some complex language that may be difficult to understand.'
              : 'This document is very difficult to read and contains extensive legal jargon.'
            }
          </p>
        </div>
      </div>
    </motion.div>
  );
};

export default DocumentStats;