
const Subject = require("../models/Subject");
const Note = require("../models/Note");
const Task = require("../models/Task");

// GET DASHBOARD STATISTICS
const getDashboardStats = async (req, res) => {
    try {
        const userId = req.user.userId;
        const today = new Date();

        // Start of today
        today.setHours(0, 0, 0, 0);

        // Get total counts
        const totalSubjects = await Subject.countDocuments({
            userId
        });

        const totalNotes = await Note.countDocuments({
            userId
        });

        const totalTasks = await Task.countDocuments({
            userId
        });

        // Pending tasks
        const pendingTasks = await Task.countDocuments({
            userId,
            status: "Pending"
        });

        // Completed tasks
        const completedTasks = await Task.countDocuments({
            userId,
            status: "Completed"
        });

        // Overdue tasks
        const overdueTasks = await Task.countDocuments({
            userId,
            status: "Pending",
            dueDate: { $lt: today }
        });

        // Completion percentage
        const completionPercentage = totalTasks === 0
            ? 0
            : Math.round(
                (completedTasks / totalTasks) * 100
            );

        // Upcoming tasks (next 7 days)
        const nextWeek = new Date(today);
        nextWeek.setDate(nextWeek.getDate() + 7);

        const upcomingTasks = await Task.find({
            userId,
            status: "Pending",
            dueDate: {
                $gte: today,
                $lte: nextWeek
            }
        })
        .populate("subjectId", "name code")
        .sort({ dueDate: 1 });

        res.status(200).json({
            message: "Dashboard statistics fetched successfully",

            statistics: {
                totalSubjects,
                totalNotes,
                totalTasks,
                pendingTasks,
                completedTasks,
                overdueTasks,
                completionPercentage
            },

            upcomingTasks
        });

    } catch (error) {
        console.error("Dashboard Error:", error.message);

        res.status(500).json({
            message: "Failed to fetch dashboard statistics"
        });
    }
};

module.exports = {
    getDashboardStats
};
