import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { STATIC_ASSESSMENTS } from '../lib/staticData';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { Trophy, Clock, CheckCircle, XCircle } from 'lucide-react';
import { toast } from 'sonner';

const AssessmentsPage = () => {
  const { user } = useAuth();
  const { theme } = useTheme();
  const isDark = theme === 'dark';
  const [assessments, setAssessments] = useState([]);
  const [selectedAssessment, setSelectedAssessment] = useState(null);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [answers, setAnswers] = useState({});
  const [showResults, setShowResults] = useState(false);
  const [results, setResults] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAssessments();
  }, []);

  const fetchAssessments = async () => {
    try {
      setAssessments(STATIC_ASSESSMENTS);
    } catch (error) {
      console.error('Error fetching assessments:', error);
      toast.error('Failed to load assessments');
    } finally {
      setLoading(false);
    }
  };

  const startAssessment = (assessment) => {
    setSelectedAssessment(assessment);
    setCurrentQuestion(0);
    setAnswers({});
    setShowResults(false);
    setResults(null);
  };

  const handleAnswer = (questionId, answer) => {
    setAnswers({ ...answers, [questionId]: answer });
  };

  const nextQuestion = () => {
    if (currentQuestion < selectedAssessment.questions.length - 1) {
      setCurrentQuestion(currentQuestion + 1);
    }
  };

  const previousQuestion = () => {
    if (currentQuestion > 0) {
      setCurrentQuestion(currentQuestion - 1);
    }
  };

  const submitAssessment = () => {
    try {
      const correct = currentAssessment.questions.filter(q => answers[q.id] === q.correct_answer).length;
      const total = currentAssessment.questions.length;
      const score = Math.round((correct / total) * 100);
      const passed = score >= currentAssessment.passing_score;
      const response = { data: { score, passed, correct_answers: correct, total_questions: total } };
      
      setResults(response.data);
      setShowResults(true);
      
      if (passed) {
        toast.success('Congratulations! You passed!');
      } else {
        toast.error("Keep trying! You'll get it next time.");
      }
    } catch (error) {
      console.error('Error submitting assessment:', error);
      toast.error('Failed to submit assessment');
    }
  };

  if (loading) {
    return (
      <div className={`flex items-center justify-center h-full ${isDark ? 'bg-slate-950' : 'bg-slate-50'}`}>
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className={isDark ? 'text-slate-400' : 'text-slate-600'}>Loading assessments...</p>
        </div>
      </div>
    );
  }

  if (showResults) {
    return (
      <div data-testid="assessment-results" className={`min-h-full p-8 ${isDark ? 'bg-slate-950' : 'bg-slate-50'}`}>
        <div className="max-w-3xl mx-auto">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className={`rounded-2xl border p-8 text-center ${
              isDark ? 'bg-slate-900/50 border-slate-800' : 'bg-white border-slate-200'
            }`}
          >
            {results.passed ? (
              <div className={isDark ? 'text-emerald-400' : 'text-green-600'}>
                <CheckCircle className="w-24 h-24 mx-auto mb-6" />
                <h2 className="text-4xl font-bold mb-4">Congratulations!</h2>
              </div>
            ) : (
              <div className={isDark ? 'text-orange-400' : 'text-orange-600'}>
                <XCircle className="w-24 h-24 mx-auto mb-6" />
                <h2 className="text-4xl font-bold mb-4">Keep Learning!</h2>
              </div>
            )}

            <div className={`rounded-xl p-6 mb-6 ${isDark ? 'bg-slate-800/50' : 'bg-slate-50'}`}>
              <div className={`text-6xl font-bold mb-2 ${isDark ? 'text-indigo-400' : 'text-indigo-600'}`}>
                {Math.round(results.score)}%
              </div>
              <div className={isDark ? 'text-slate-400' : 'text-slate-600'}>
                You got {results.correct} out of {results.total} questions correct
              </div>
            </div>

            <div className="flex gap-4 justify-center">
              <button
                onClick={() => {
                  setShowResults(false);
                  setSelectedAssessment(null);
                }}
                className={`px-6 py-3 rounded-full font-semibold transition-all ${
                  isDark 
                    ? 'bg-slate-700 hover:bg-slate-600 text-white' 
                    : 'bg-slate-200 hover:bg-slate-300 text-slate-900'
                }`}
              >
                Back to Assessments
              </button>
              {!results.passed && (
                <button
                  onClick={() => startAssessment(selectedAssessment)}
                  className="px-6 py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-full font-semibold transition-all"
                >
                  Try Again
                </button>
              )}
            </div>
          </motion.div>
        </div>
      </div>
    );
  }

  if (selectedAssessment) {
    const question = selectedAssessment.questions[currentQuestion];
    const progress = ((currentQuestion + 1) / selectedAssessment.questions.length) * 100;

    return (
      <div data-testid="assessment-quiz" className={`min-h-full p-8 ${isDark ? 'bg-slate-950' : 'bg-slate-50'}`}>
        <div className="max-w-3xl mx-auto">
          {/* Progress Bar */}
          <div className="mb-8">
            <div className={`flex justify-between text-sm mb-2 ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
              <span>Question {currentQuestion + 1} of {selectedAssessment.questions.length}</span>
              <span>{Math.round(progress)}% Complete</span>
            </div>
            <div className={`w-full rounded-full h-2 ${isDark ? 'bg-slate-800' : 'bg-slate-200'}`}>
              <div
                className="bg-gradient-to-r from-indigo-500 to-purple-500 h-2 rounded-full transition-all duration-300"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>

          {/* Question Card */}
          <motion.div
            key={currentQuestion}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className={`rounded-2xl border p-8 mb-6 ${
              isDark ? 'bg-slate-900/50 border-slate-800' : 'bg-white border-slate-200'
            }`}
          >
            <h3 className={`text-2xl font-semibold mb-6 ${isDark ? 'text-white' : 'text-slate-900'}`}>
              {question.question}
            </h3>

            <div className="space-y-3">
              {question.options.map((option, index) => (
                <button
                  key={index}
                  data-testid={`option-${index}`}
                  onClick={() => handleAnswer(question.id, option)}
                  className={`w-full p-4 rounded-xl border-2 text-left transition-all ${
                    answers[question.id] === option
                      ? isDark
                        ? 'border-indigo-500 bg-indigo-500/20'
                        : 'border-indigo-500 bg-indigo-50'
                      : isDark
                        ? 'border-slate-700 hover:border-indigo-500/50 hover:bg-slate-800/50'
                        : 'border-slate-200 hover:border-indigo-200 hover:bg-slate-50'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center ${
                      answers[question.id] === option
                        ? 'border-indigo-500 bg-indigo-500'
                        : isDark ? 'border-slate-600' : 'border-slate-300'
                    }`}>
                      {answers[question.id] === option && (
                        <div className="w-2 h-2 rounded-full bg-white"></div>
                      )}
                    </div>
                    <span className={isDark ? 'text-white' : 'text-slate-900'}>{option}</span>
                  </div>
                </button>
              ))}
            </div>
          </motion.div>

          {/* Navigation */}
          <div className="flex justify-between">
            <button
              onClick={previousQuestion}
              disabled={currentQuestion === 0}
              className={`px-6 py-3 rounded-full font-semibold transition-all disabled:opacity-50 disabled:cursor-not-allowed ${
                isDark 
                  ? 'bg-slate-700 hover:bg-slate-600 text-white' 
                  : 'bg-slate-200 hover:bg-slate-300 text-slate-900'
              }`}
            >
              Previous
            </button>

            {currentQuestion === selectedAssessment.questions.length - 1 ? (
              <button
                data-testid="submit-assessment-button"
                onClick={submitAssessment}
                className="px-6 py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-full font-semibold transition-all"
              >
                Submit Assessment
              </button>
            ) : (
              <button
                onClick={nextQuestion}
                className="px-6 py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-full font-semibold transition-all"
              >
                Next
              </button>
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div data-testid="assessments-page" className={`min-h-full p-8 ${isDark ? 'bg-slate-950' : 'bg-slate-50'}`}>
      <div className="max-w-5xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <h1 className={`text-4xl font-bold mb-8 ${isDark ? 'text-white' : 'text-slate-900'}`}>Assessments</h1>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {assessments.map((assessment, index) => (
              <motion.div
                key={assessment.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                className={`rounded-2xl border p-6 hover:shadow-lg transition-all ${
                  isDark 
                    ? 'bg-slate-900/50 border-slate-800 hover:border-slate-700' 
                    : 'bg-white border-slate-200 hover:border-slate-300'
                }`}
              >
                <div className="flex items-start gap-4 mb-4">
                  <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-yellow-400 to-orange-500 flex items-center justify-center shadow-lg shadow-orange-500/20">
                    <Trophy className="w-6 h-6 text-white" />
                  </div>
                  <div className="flex-1">
                    <h3 className={`text-xl font-semibold mb-1 ${isDark ? 'text-white' : 'text-slate-900'}`}>
                      {assessment.title}
                    </h3>
                    <p className={`text-sm ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
                      {assessment.description}
                    </p>
                  </div>
                </div>

                <div className={`flex items-center gap-4 text-sm mb-4 ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
                  <div className="flex items-center gap-1">
                    <Clock className="w-4 h-4" />
                    <span>{assessment.questions.length} questions</span>
                  </div>
                  <div>
                    Passing: {assessment.passing_score}%
                  </div>
                </div>

                <button
                  data-testid={`start-assessment-${assessment.id}`}
                  onClick={() => startAssessment(assessment)}
                  className="w-full bg-indigo-600 hover:bg-indigo-700 text-white rounded-full px-6 py-3 font-semibold transition-all"
                >
                  Start Assessment
                </button>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default AssessmentsPage;
