import { useEffect, useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { createLeave, getMyLeaves, getUserBalance, reset } from '../slices/leaveSlice'; 
import { FaPlus, FaHistory } from 'react-icons/fa';

const Dashboard = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const { user } = useSelector((state) => state.auth);
  // Get 'balance' from state (this is the live data from the server)
  const { leaves, balance, isLoading, isError, message } = useSelector((state) => state.leaves);

  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({
    leaveType: 'sick',
    startDate: '',
    endDate: '',
    reason: '',
  });

  const { leaveType, startDate, endDate, reason } = formData;

  useEffect(() => {
    if (isError) {
      toast.error(message);
    }

    if (!user) {
      navigate('/login');
    } else {
      // Fetch both leaves history AND current balance
      dispatch(getMyLeaves());
      dispatch(getUserBalance());
    }

    // We do NOT reset here to keep the data visible if you navigate away and back
    // return () => { dispatch(reset()); };
  }, [user, navigate, isError, message, dispatch]);

  const onChange = (e) => {
    setFormData((prevState) => ({
      ...prevState,
      [e.target.name]: e.target.value,
    }));
  };

  const calculateDays = (start, end) => {
    const startDate = new Date(start);
    const endDate = new Date(end);
    const timeDiff = endDate.getTime() - startDate.getTime();
    const daysDiff = timeDiff / (1000 * 3600 * 24) + 1;
    return daysDiff > 0 ? Math.ceil(daysDiff) : 0;
  };

  const onSubmit = (e) => {
    e.preventDefault();
    const totalDays = calculateDays(startDate, endDate);
    
    if (totalDays <= 0) {
      toast.error('End date must be after start date');
      return;
    }

    dispatch(createLeave({ ...formData, totalDays }));
    setShowModal(false);
    setFormData({ leaveType: 'sick', startDate: '', endDate: '', reason: '' });
    toast.success('Leave Request Submitted');
  };

  // Use the fetched balance from Redux, or fallback to user default if loading
  const displayBalance = balance || user?.leaveBalance || { sickLeave: 10, casualLeave: 5, vacation: 5 };

  if (isLoading && !leaves) {
      return <div className="text-center mt-20">Loading...</div>;
  }

  return (
    <div className="container mx-auto p-4">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold text-gray-800">Welcome, {user && user.name}</h1>
        <button 
          onClick={() => setShowModal(true)}
          className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-lg flex items-center gap-2 transition shadow-md"
        >
          <FaPlus /> Apply for Leave
        </button>
      </div>

      {/* Balance Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-white p-6 rounded-xl shadow-md border-l-4 border-red-500">
          <p className="text-gray-500 font-medium">Sick Leave Balance</p>
          <p className="text-3xl font-bold text-gray-800">{displayBalance.sickLeave} Days</p>
        </div>
        <div className="bg-white p-6 rounded-xl shadow-md border-l-4 border-yellow-500">
          <p className="text-gray-500 font-medium">Casual Leave Balance</p>
          <p className="text-3xl font-bold text-gray-800">{displayBalance.casualLeave} Days</p>
        </div>
        <div className="bg-white p-6 rounded-xl shadow-md border-l-4 border-green-500">
          <p className="text-gray-500 font-medium">Vacation Balance</p>
          <p className="text-3xl font-bold text-gray-800">{displayBalance.vacation} Days</p>
        </div>
      </div>

      {/* Leave History */}
      <div className="bg-white rounded-xl shadow-md overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-200 flex items-center gap-2 bg-gray-50">
           <FaHistory className="text-gray-600"/>
           <h2 className="text-xl font-semibold text-gray-800">My Leave History</h2>
        </div>
        
        {leaves.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="min-w-full text-left">
              <thead className="bg-gray-100 border-b">
                <tr>
                  <th className="px-6 py-3 text-xs font-semibold text-gray-600 uppercase tracking-wider">Type</th>
                  <th className="px-6 py-3 text-xs font-semibold text-gray-600 uppercase tracking-wider">Dates</th>
                  <th className="px-6 py-3 text-xs font-semibold text-gray-600 uppercase tracking-wider">Days</th>
                  <th className="px-6 py-3 text-xs font-semibold text-gray-600 uppercase tracking-wider">Reason</th>
                  <th className="px-6 py-3 text-xs font-semibold text-gray-600 uppercase tracking-wider">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {leaves.map((leave) => (
                  <tr key={leave._id} className="hover:bg-gray-50 transition duration-150">
                    <td className="px-6 py-4 capitalize font-medium">{leave.leaveType}</td>
                    <td className="px-6 py-4 text-sm text-gray-600">
                      {new Date(leave.startDate).toLocaleDateString()} - {new Date(leave.endDate).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-600">{leave.totalDays}</td>
                    <td className="px-6 py-4 text-sm text-gray-600 max-w-xs truncate" title={leave.reason}>{leave.reason}</td>
                    <td className="px-6 py-4">
                      <span className={`px-3 py-1 text-xs font-bold rounded-full 
                        ${leave.status === 'approved' ? 'bg-green-100 text-green-700' : 
                          leave.status === 'rejected' ? 'bg-red-100 text-red-700' : 
                          'bg-yellow-100 text-yellow-700'}`}>
                        {leave.status.toUpperCase()}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="p-8 text-center text-gray-500">
            <p className="text-lg">No leave history found.</p>
            <p className="text-sm">Apply for a leave to get started!</p>
          </div>
        )}
      </div>

      {/* Apply Leave Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50 backdrop-blur-sm">
          <div className="bg-white rounded-xl shadow-2xl p-8 w-full max-w-md transform transition-all scale-100">
            <h2 className="text-2xl font-bold mb-6 text-gray-800 border-b pb-2">Apply for Leave</h2>
            <form onSubmit={onSubmit}>
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">Leave Type</label>
                <select 
                  name="leaveType" 
                  value={leaveType} 
                  onChange={onChange} 
                  className="w-full border border-gray-300 p-2.5 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition"
                >
                  <option value="sick">Sick Leave</option>
                  <option value="casual">Casual Leave</option>
                  <option value="vacation">Vacation</option>
                </select>
              </div>
              <div className="grid grid-cols-2 gap-4 mb-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Start Date</label>
                  <input 
                    type="date" 
                    name="startDate" 
                    value={startDate} 
                    onChange={onChange} 
                    required 
                    className="w-full border border-gray-300 p-2.5 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" 
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">End Date</label>
                  <input 
                    type="date" 
                    name="endDate" 
                    value={endDate} 
                    onChange={onChange} 
                    required 
                    className="w-full border border-gray-300 p-2.5 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" 
                  />
                </div>
              </div>
              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 mb-2">Reason</label>
                <textarea 
                  name="reason" 
                  value={reason} 
                  onChange={onChange} 
                  required 
                  rows="3" 
                  className="w-full border border-gray-300 p-2.5 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                  placeholder="Why do you need this leave?"
                ></textarea>
              </div>
              <div className="flex justify-end gap-3 pt-2">
                <button 
                  type="button" 
                  onClick={() => setShowModal(false)} 
                  className="px-4 py-2 text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-lg transition"
                >
                  Cancel
                </button>
                <button 
                  type="submit" 
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 shadow-md transition"
                >
                  Submit Request
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Dashboard;