import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { useAuth } from '../context/AuthContext';
import { applicationAPI } from '../services/api';
import Navbar from '../components/Navbar';
import StatsCard from '../components/StatsCard';
import UpcomingInterviews from '../components/UpcomingInterviews';

const Dashboard = () => {
  const [stats, setStats] = useState(null);
  const [upcomingInterviews, setUpcomingInterviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const [statsRes, upcomingRes] = await Promise.all([
        applicationAPI.getStats(),
        applicationAPI.getUpcoming(),
      ]);

      setStats(statsRes.data.data);
      setUpcomingInterviews(upcomingRes.data.data);
    } catch (error) {
      toast.error('Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <div className="flex items-center justify-center h-96">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-indigo-500"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
          <p className="mt-2 text-gray-600">Track your job application journey</p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-4 mb-8">
          <StatsCard
            title="Total"
            count={stats?.total || 0}
            color="gray"
            icon="📊"
          />
          <StatsCard
            title="Wishlist"
            count={stats?.Wishlist || 0}
            color="blue"
            icon="⭐"
          />
          <StatsCard
            title="Applied"
            count={stats?.Applied || 0}
            color="yellow"
            icon="📤"
          />
          <StatsCard
            title="Interview"
            count={stats?.Interview || 0}
            color="purple"
            icon="💼"
          />
          <StatsCard
            title="Offer"
            count={stats?.Offer || 0}
            color="green"
            icon="🎉"
          />
          <StatsCard
            title="Rejected"
            count={stats?.Rejected || 0}
            color="red"
            icon="❌"
          />
        </div>

        {/* Upcoming Interviews */}
        <div className="mb-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">
            Upcoming Interviews
          </h2>
          <UpcomingInterviews interviews={upcomingInterviews} />
        </div>

        {/* Quick Actions */}
        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-xl font-semibold mb-4">Quick Actions</h2>
          <div className="flex gap-4">
            <button
              onClick={() => navigate('/applications')}
              className="bg-indigo-600 text-white px-6 py-2 rounded-md hover:bg-indigo-700 transition"
            >
              View All Applications
            </button>
            <button
              onClick={() => navigate('/applications?action=add')}
              className="bg-green-600 text-white px-6 py-2 rounded-md hover:bg-green-700 transition"
            >
              Add New Application
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
