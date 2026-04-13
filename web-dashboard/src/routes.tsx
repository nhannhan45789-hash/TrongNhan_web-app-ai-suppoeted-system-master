import { Icon } from '@chakra-ui/react';
import {
  MdBarChart,
  MdPerson,
  MdHome,
  MdLock,
  MdPeople,
  MdChat,
  MdAccountCircle,
} from 'react-icons/md';
import { IRoute } from 'types/navigation';

// Admin routes
export const adminRoutes: IRoute[] = [
  {
    name: 'Dashboard',
    layout: '/admin',
    path: '/dashboard',
    icon: <Icon as={MdHome} width="20px" height="20px" color="inherit" />,
  },
  {
    name: 'Staff',
    layout: '/admin',
    path: '/users',
    icon: <Icon as={MdPeople} width="20px" height="20px" color="inherit" />,
  },
  {
    name: 'Customers',
    layout: '/admin',
    path: '/customers',
    icon: <Icon as={MdPerson} width="20px" height="20px" color="inherit" />,
  },
  {
    name: 'Conversations',
    layout: '/admin',
    path: '/conversations',
    icon: <Icon as={MdChat} width="20px" height="20px" color="inherit" />,
  },
  {
    name: 'Profile',
    layout: '/admin',
    path: '/profile',
    icon: <Icon as={MdAccountCircle} width="20px" height="20px" color="inherit" />,
  },
];

// Staff routes
export const staffRoutes: IRoute[] = [
  {
    name: 'Dashboard',
    layout: '/admin',
    path: '/dashboard',
    icon: <Icon as={MdHome} width="20px" height="20px" color="inherit" />,
  },
  {
    name: 'Upload Audio',
    layout: '/admin',
    path: '/upload-audio',
    icon: <Icon as={MdBarChart} width="20px" height="20px" color="inherit" />,
  },
  {
    name: 'Conversations',
    layout: '/admin',
    path: '/conversations',
    icon: <Icon as={MdChat} width="20px" height="20px" color="inherit" />,
  },
  {
    name: 'Profile',
    layout: '/admin',
    path: '/profile',
    icon: <Icon as={MdAccountCircle} width="20px" height="20px" color="inherit" />,
  },
];

// Customer routes
export const customerRoutes: IRoute[] = [
  {
    name: 'Conversations',
    layout: '/customer',
    path: '/conversations',
    icon: <Icon as={MdChat} width="20px" height="20px" color="inherit" />,
  },
];

// Auth routes
export const authRoutes: IRoute[] = [
  {
    name: 'Sign In',
    layout: '/auth',
    path: '/sign-in',
    icon: <Icon as={MdLock} width="20px" height="20px" color="inherit" />,
  },
];

const routes: IRoute[] = [
  ...adminRoutes,
  ...staffRoutes,
  ...customerRoutes,
  ...authRoutes,
];

export default routes;

