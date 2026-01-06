import Admin from './pages/Admin';
import Home from './pages/Home';
import Register from './pages/Register';
import Episode from './pages/Episode';


export const PAGES = {
    "Admin": Admin,
    "Home": Home,
    "Register": Register,
    "Episode": Episode,
}

export const pagesConfig = {
    mainPage: "Home",
    Pages: PAGES,
};