import { useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { getAllLeaves, updateLeaveStatus, reset } from '../slices/leaveSlice';
import { FaCheck, FaTimes, FaUserTie, FaSpinner } from 'react-icons/fa';

const ManagerDashboard = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const { user } = useSelector((state) => state.auth);
  const { leaves, isLoading, isError, message } = useSelector((state) => state.leaves);

  useEffect(() => {
    if (isError) {
      toast.error(message);
    }

    if (!user || user.role !== 'manager') {
      navigate('/login');
    } else {
      dispatch(getAllLeaves());
    }

    return () => {
      dispatch(reset());
    };
  }, [user, navigate, isError, message, dispatch]);

  const handleStatusUpdate = (id, status) => {
    dispatch(updateLeaveStatus({ id, status }));
    toast.info(`Leave request ${status}`);
  };

  // Filter for dashboard stats
  const pendingCount = leaves.filter(l => l.status === 'pending').length;
  const approvedCount = leaves.filter(l => l.status === 'approved').length;
  const rejectedCount = leaves.filter(l => l.status === 'rejected').length;

  if (isLoading) {
    return (
        <div className="flex justify-center items-center h-64">
            <FaSpinner className="animate-spin text-4xl text-blue-600" />
        </div>
    );
  }

  return (
    <div className="container mx-auto p-4">
      <h1 className="text-3xl font-bold text-gray-800 mb-8 flex items-center gap-3">
        <FaUserTie /> Manager Dashboard
      </h1>

      {/* Stats Row */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-white p-6 rounded-xl shadow-md border-l-4 border-yellow-500">
          <p className="text-gray-500 font-medium">Pending Requests</p>
          <p className="text-3xl font-bold text-gray-800">{pendingCount}</p>
        </div>
        <div className="bg-white p-6 rounded-xl shadow-md border-l-4 border-green-500">
          <p className="text-gray-500 font-medium">Approved Requests</p>
          <p className="text-3xl font-bold text-gray-800">{approvedCount}</p>
        </div>
        <div className="bg-white p-6 rounded-xl shadow-md border-l-4 border-red-500">
          <p className="text-gray-500 font-medium">Rejected Requests</p>
          <p className="text-3xl font-bold text-gray-800">{rejectedCount}</p>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-md overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-200 bg-gray-50">
           <h2 className="text-xl font-semibold text-gray-800">All Leave Requests</h2>
        </div>

        {leaves.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="min-w-full text-left">
              <thead className="bg-gray-100 border-b">
                <tr>
                  <th className="px-6 py-3 text-xs font-semibold text-gray-600 uppercase tracking-wider">Employee</th>
                  <th className="px-6 py-3 text-xs font-semibold text-gray-600 uppercase tracking-wider">Type</th>
                  <th className="px-6 py-3 text-xs font-semibold text-gray-600 uppercase tracking-wider">Dates</th>
                  <th className="px-6 py-3 text-xs font-semibold text-gray-600 uppercase tracking-wider">Days</th>
                  <th className="px-6 py-3 text-xs font-semibold text-gray-600 uppercase tracking-wider">Reason</th>
                  <th className="px-6 py-3 text-xs font-semibold text-gray-600 uppercase tracking-wider">Status</th>
                  <th className="px-6 py-3 text-xs font-semibold text-gray-600 uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {leaves.map((leave) => (
                  <tr key={leave._id} className="hover:bg-gray-50 transition duration-150">
                    <td className="px-6 py-4 font-medium text-gray-900">
                        {leave.userId?.name || 'Unknown'}
                        <div className="text-xs text-gray-500">{leave.userId?.email}</div>
                    </td>
                    <td className="px-6 py-4 capitalize font-medium">{leave.leaveType}</td>
                    <td className="px-6 py-4 text-sm text-gray-600">
                      {new Date(leave.startDate).toLocaleDateString()} - {new Date(leave.endDate).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-600">{leave.totalDays}</td>
                    <td className="px-6 py-4 max-w-xs truncate text-sm text-gray-600" title={leave.reason}>{leave.reason}</td>
                    <td className="px-6 py-4">
                      <span className={`px-3 py-1 text-xs font-bold rounded-full 
                        ${leave.status === 'approved' ? 'bg-green-100 text-green-700' : 
                          leave.status === 'rejected' ? 'bg-red-100 text-red-700' : 
                          'bg-yellow-100 text-yellow-700'}`}>
                        {leave.status.toUpperCase()}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                        {leave.status === 'pending' && (
                            <div className="flex gap-2">
                                <button 
                                    onClick={() => handleStatusUpdate(leave._id, 'approved')}
                                    className="p-2 text-green-600 hover:bg-green-100 rounded-full transition"
                                    title="Approve"
                                >
                                    <FaCheck />
                                </button>
                                <button 
                                    onClick={() => handleStatusUpdate(leave._id, 'rejected')}
                                    className="p-2 text-red-600 hover:bg-red-100 rounded-full transition"
                                    title="Reject"
                                >
                                    <FaTimes />
                                </button>
                            </div>
                        )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="p-8 text-center text-gray-500">No leave requests found.</div>
        )}
      </div>
    </div>
  );
};

export default ManagerDashboard;