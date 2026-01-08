import Admin from './pages/Admin';
import Episode from './pages/Episode';
import Home from './pages/Home';
import Register from './pages/Register';
import RegisterWebinar from './pages/RegisterWebinar';


export const PAGES = {
    "Admin": Admin,
    "Episode": Episode,
    "Home": Home,
    "Register": Register,
    "RegisterWebinar": RegisterWebinar,
}

export const pagesConfig = {
    mainPage: "Home",
    Pages: PAGES,
};