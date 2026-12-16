
import { NavLink } from "react-router-dom";

function Sidebar() {
    return (
        <aside className="sidebar">

            <h3 className="sidebar-heading">WORKSPACE</h3>

            <ul className="sidebar-menu">
                <li>
                    <NavLink to="/dashboard">Dashboard</NavLink>
                </li>

                <li>
                    <NavLink to="/subjects">My Subjects</NavLink>
                </li>

                <li>
                    <NavLink to="/notes">My Notes</NavLink>
                </li>

                <li>
                    <NavLink to="/tasks">Tasks</NavLink>
                </li>
            </ul>

            <h3 className="sidebar-heading exam-sidebar-heading">
                EXAM PREPARATION
            </h3>

            <ul className="sidebar-menu">
                <li>
    <NavLink to="/exam-dashboard">
        Exam Dashboard
    </NavLink>
</li>
                <li>
                    <NavLink to="/question-papers">
                        Previous Year Papers
                    </NavLink>
                </li>

                <li>
                    <NavLink to="/preparation">
                        Preparation Tracker
                    </NavLink>
                </li>
            </ul>

        </aside>
    );
}

export default Sidebar;
