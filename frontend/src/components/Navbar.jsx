import { Link, useNavigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { logout, reset } from '../slices/authSlice';
import { FaSignOutAlt, FaSignInAlt, FaUser } from 'react-icons/fa';

const Navbar = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);

  const onLogout = () => {
    dispatch(logout());
    dispatch(reset());
    navigate('/login');
  };

  return (
    <header className='bg-white shadow-md'>
      <div className='container mx-auto px-4 py-4 flex justify-between items-center'>
        <div className='text-xl font-bold text-blue-600'>
          <Link to='/'>LeaveManager</Link>
        </div>
        <ul className='flex items-center space-x-6'>
          {user ? (
            <>
              <li className='text-gray-600 font-medium'>Hello, {user.name}</li>
              <li>
                <button
                  className='flex items-center space-x-1 text-gray-600 hover:text-red-500 transition duration-300'
                  onClick={onLogout}
                >
                  <FaSignOutAlt /> <span>Logout</span>
                </button>
              </li>
            </>
          ) : (
            <>
              <li>
                <Link to='/login' className='flex items-center space-x-1 text-gray-600 hover:text-blue-600 transition duration-300'>
                  <FaSignInAlt /> <span>Login</span>
                </Link>
              </li>
              <li>
                <Link to='/register' className='flex items-center space-x-1 text-gray-600 hover:text-blue-600 transition duration-300'>
                  <FaUser /> <span>Register</span>
                </Link>
              </li>
            </>
          )}
        </ul>
      </div>
    </header>
  );
};

export default Navbar;