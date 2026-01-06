import Admin from './pages/Admin';
import Home from './pages/Home';
import Register from './pages/Register';
import Episode from './pages/Episode';
import EpisodeOne from './pages/EpisodeOne';


export const PAGES = {
    "Admin": Admin,
    "Home": Home,
    "Register": Register,
    "Episode": Episode,
    "EpisodeOne": EpisodeOne,
}

export const pagesConfig = {
    mainPage: "Home",
    Pages: PAGES,
};