import HydrateFallback from '../shared/components/HydrateFallback.jsx'
import NotFoundPage from '../shared/components/NotFoundPage.jsx'
import AccountLayout from '../routes/account/AccountLayout.jsx'
import ProfilePage from '../routes/account/ProfilePage.jsx'
import LoginPage from '../routes/login/LoginPage.jsx'
import MoviePage from '../routes/movie/MoviePage.jsx'
import MoviesPage from '../routes/movies/MoviesPage.jsx'
import SchedulePage from '../routes/schedule/SchedulePage.jsx'
import RootLayout from './RootLayout.jsx'
import { guestOnly, requireUser } from './authMiddleware.js'

// Маршрути сайту: масив об'єктів маршрутів React Router, з якого
// App.jsx створює роутер. Сторінки — компоненти в `Component`, тож цей
// файл обходиться без JSX.
export const routes = [
  {
    path: '/',
    Component: RootLayout,
    // Поки працює middleware першого переходу, показується цей компонент.
    HydrateFallback,
    children: [
      { index: true, Component: MoviesPage },
      { path: 'movies/:movieId', Component: MoviePage },
      { path: 'schedule', Component: SchedulePage },
      { path: 'login', middleware: [guestOnly], Component: LoginPage },
      // Маршрут без path нічого не додає до адреси: його middleware
      // перевіряє користувача перед кожним дочірнім маршрутом.
      {
        middleware: [requireUser],
        children: [
          // lazy: код сторінки — окремий файл збірки, і браузер завантажує
          // його лише тоді, коли сторінку відкривають.
          {
            path: 'booking/:sessionId',
            lazy: {
              Component: async () =>
                (await import('../routes/booking/BookingPage.jsx')).default,
            },
          },
          {
            path: 'account',
            Component: AccountLayout,
            children: [
              { index: true, Component: ProfilePage },
              {
                path: 'tickets',
                lazy: {
                  Component: async () =>
                    (await import('../routes/account/TicketsPage.jsx')).default,
                },
              },
            ],
          },
        ],
      },
      // Усередині маршруту /, тож «Сторінку не знайдено» — під шапкою.
      { path: '*', Component: NotFoundPage },
    ],
  },
]
