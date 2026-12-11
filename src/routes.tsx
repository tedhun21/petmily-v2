import { createBrowserRouter } from 'react-router-dom';
import { Layout } from '@/components/Layout';

import HomePage from '@/pages/home/page';
import SignPage from '@/pages/sign/page';
import SignupPage from '@/pages/signup/page';
import SearchPage from '@/pages/search/page';
import ReviewsPage from '@/pages/reviews/page';
import FaQPage from '@/pages/faq/page';
import ChatsPage from '@/pages/chats/page';
import ChatPage from '@/pages/chats/:id/page';
import CaresPage from '@/pages/reservations/page';
import CarePage from '@/pages/reservations/:id/page';
import MapsPage from '@/pages/reservations/:id/maps/page';
import ReviewPage from '@/pages/reservations/:id/review/page';
import JournalPage from '@/pages/reservations/:id/journal/page';
import MyPage from '@/pages/me/page';
import EditMePage from '@/pages/me/edit/page';
import CreatePetPage from '@/pages/me/pets/register/page';
import EditPetPage from '@/pages/me/pets/:id/edit/page';
import ProfilePage from './pages/users/:id/page';
import BookPage from '@/pages/users/:id/book/page';
import ConfirmPage from './pages/users/:id/book/confirm/page';

import RedirectPage from '@/pages/common/Redirect';
import NotFoundPage from '@/pages/common/NotFound';

export const routes = [
  {
    path: '/',
    element: <Layout />,
    children: [
      { index: true, element: <HomePage /> },
      { path: 'sign', element: <SignPage /> },
      { path: 'signup', element: <SignupPage /> },
      { path: 'search', element: <SearchPage /> },
      { path: 'reviews', element: <ReviewsPage /> },
      { path: 'faq', element: <FaQPage /> },
      { path: 'chats', element: <ChatsPage /> },
      { path: 'chats/:id', element: <ChatPage /> },
      { path: 'reservations', element: <CaresPage /> },
      { path: 'reservations/:id', element: <CarePage /> },
      { path: 'reservations/:id/review', element: <ReviewPage /> },
      { path: 'reservations/:id/journal', element: <JournalPage /> },
      { path: 'reservations/:id/maps', element: <MapsPage /> },
      { path: 'me', element: <MyPage /> },
      { path: 'me/edit', element: <EditMePage /> },
      { path: 'me/pets/register', element: <CreatePetPage /> },
      { path: 'me/pets/:id/edit', element: <EditPetPage /> },
      { path: 'users/:id', element: <ProfilePage /> },
      { path: 'users/:id/book', element: <BookPage /> },
      { path: 'users/:id/book/:reservationId/confirm', element: <ConfirmPage /> },
      { path: 'auth/google/callback', element: <RedirectPage /> },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
];

export const router = createBrowserRouter(routes);
