# TaskFlow - Modern Task Management System

A beautiful and feature-rich web-based task management application built with vanilla JavaScript, HTML, and CSS.

![TaskFlow](https://img.shields.io/badge/TaskFlow-v1.0-blue)
![License](https://img.shields.io/badge/license-MIT-green)

## ✨ Features

### Core Functionality
- **📝 Task Management**: Create, edit, and delete tasks with ease
- **✅ Task Completion**: Mark tasks as complete/incomplete with satisfying animations
- **🔍 Smart Filtering**: Filter tasks by status (All, Active, Completed, Overdue)
- **🔎 Search**: Real-time search across task titles and descriptions
- **💾 Local Storage**: All tasks persist in browser local storage
- **⏰ Smart Reminders**: Automatic notifications for approaching deadlines

### Task Details
Each task includes:
- Task title (required)
- Detailed description (optional)
- Due date (required)
- Due time (optional)
- Priority level (Low, Medium, High)
- Completion status

### User Experience
- **🎨 Premium Design**: Modern glassmorphism effects with smooth animations
- **🌓 Dark Mode**: Toggle between light and dark themes
- **📱 Responsive**: Works beautifully on desktop, tablet, and mobile
- **♿ Accessibility**: Keyboard navigation and ARIA labels
- **🔔 Browser Notifications**: Desktop notifications for task reminders (with permission)

## 🚀 Getting Started

### Prerequisites
- A modern web browser (Chrome, Firefox, Safari, Edge)
- No server or installation required!

### Installation

1. Simply open `index.html` in your web browser:
   - Double-click the file, or
   - Right-click and select "Open with" your preferred browser, or
   - Drag and drop the file into your browser window

2. That's it! The application runs entirely in your browser.

### Usage

#### Adding a Task
1. Click the **"Add New Task"** button
2. Fill in the task details:
   - Enter a task title (required)
   - Add a description (optional)
   - Set the due date (required)
   - Optionally set a specific time
   - Choose priority level
3. Click **"Add Task"**

#### Managing Tasks
- **Complete a task**: Click the checkbox next to the task
- **Edit a task**: Click the edit (pencil) icon
- **Delete a task**: Click the delete (trash) icon
- **Filter tasks**: Use the filter buttons to view specific task categories
- **Search tasks**: Type in the search box to find tasks instantly

#### Reminders
- The app automatically checks for upcoming deadlines
- You'll receive notifications for tasks due within 1 hour
- Overdue tasks are highlighted and trigger alerts
- Grant browser notification permission for desktop alerts

#### Theme Toggle
- Click the sun/moon icon in the header to switch between light and dark modes
- Your preference is saved automatically

## 📊 Dashboard Statistics

The app displays real-time statistics:
- **Total Tasks**: All tasks in your list
- **Completed**: Tasks you've finished
- **Pending**: Tasks still to be done
- **Due Soon**: Tasks approaching their deadline (within 24 hours)

## 🎨 Design Features

### Visual Design
- **Modern Color Palette**: Vibrant gradients with HSL-based colors
- **Glassmorphism**: Frosted glass effects with backdrop blur
- **Smooth Animations**: Micro-interactions throughout the interface
- **Typography**: Premium fonts from Google Fonts (Inter & Outfit)
- **Gradient Accents**: Eye-catching gradient buttons and icons

### Responsive Breakpoints
- **Desktop**: Full feature set with multi-column layout
- **Tablet**: Optimized 2-column layout
- **Mobile**: Single-column stacked layout

## 🔧 Technical Details

### Technologies Used
- **HTML5**: Semantic markup with accessibility features
- **CSS3**: Modern CSS with custom properties, animations, and Grid/Flexbox
- **Vanilla JavaScript**: No frameworks or dependencies
- **Local Storage API**: Client-side data persistence
- **Notification API**: Browser notifications for reminders

### Browser Compatibility
- Chrome/Edge 90+
- Firefox 88+
- Safari 14+
- Opera 76+

### File Structure
```
task-manager/
├── index.html          # Main HTML structure
├── styles.css          # Complete styling and design system
├── script.js           # Application logic and functionality
└── README.md          # This file
```

## 🎯 Key Features Explained

### Local Storage Persistence
All tasks are automatically saved to your browser's local storage. Your tasks will persist even after:
- Closing the browser
- Refreshing the page
- System restarts

**Note**: Tasks are stored per browser. If you switch browsers, your tasks won't transfer automatically.

### Reminder System
The app includes an intelligent reminder system that:
- Checks for approaching deadlines every minute
- Notifies you when tasks are due within 1 hour
- Alerts you about overdue tasks
- Prevents notification spam by tracking when reminders were last sent
- Supports both in-app and browser desktop notifications

### Priority System
Three priority levels help you organize tasks:
- **High**: Red accent, for urgent tasks
- **Medium**: Yellow accent, for normal tasks
- **Low**: Blue accent, for less urgent tasks

### Smart Date Display
The app intelligently formats due dates:
- "Today" for tasks due today
- "Tomorrow" for tasks due tomorrow
- Full date for other tasks
- Time included when specified

## 🔐 Privacy & Security

- **100% Client-Side**: All data stays on your device
- **No Server**: No data is sent to any server
- **No Tracking**: No analytics or tracking scripts
- **Open Source**: Full transparency in the code

## 🛠️ Customization

### Changing Colors
Edit the CSS variables in `styles.css` under the `:root` section:
```css
:root {
    --color-primary: hsl(250, 84%, 54%);
    --color-secondary: hsl(280, 80%, 58%);
    --color-accent: hsl(320, 85%, 58%);
    /* ... more variables */
}
```

### Adjusting Reminder Frequency
In `script.js`, find the `startReminderCheck()` method:
```javascript
this.reminderInterval = setInterval(() => {
    this.checkReminders();
}, 60000); // Change this value (in milliseconds)
```

## 📝 Tips & Best Practices

1. **Set specific times** for important deadlines to get accurate reminders
2. **Use priorities** to focus on what matters most
3. **Add descriptions** to provide context for complex tasks
4. **Regular reviews**: Use the filter system to review completed and pending tasks
5. **Enable notifications**: Allow browser notifications for the best reminder experience

## 🐛 Troubleshooting

### Tasks not saving?
- Check if your browser allows local storage
- Ensure you're not in private/incognito mode

### Not receiving notifications?
- Check browser notification permissions
- Grant permission when prompted
- Check system notification settings

### Theme not persisting?
- Clear browser cache and try again
- Check local storage access

## 🚀 Future Enhancements

Possible features for future versions:
- Task categories/tags
- Recurring tasks
- Task export/import
- Calendar view
- Collaboration features
- Cloud sync
- Mobile app version

## 📄 License

MIT License - Feel free to use, modify, and distribute as needed.

## 🙏 Acknowledgments

- Design inspiration from modern web applications
- Icons: Custom SVG icons
- Fonts: Google Fonts (Inter & Outfit)

---

**Enjoy organizing your tasks with TaskFlow!** 🎉

For issues or suggestions, feel free to reach out or contribute to the project.
