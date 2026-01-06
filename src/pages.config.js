import Admin from './pages/Admin';
import Episode from './pages/Episode';
import Home from './pages/Home';
import Register from './pages/Register';


export const PAGES = {
    "Admin": Admin,
    "Episode": Episode,
    "Home": Home,
    "Register": Register,
}

export const pagesConfig = {
    mainPage: "Home",
    Pages: PAGES,
};