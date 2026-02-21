# 🚀 Deploying TaskFlow to GitHub Pages

Follow these simple steps to host your task manager on GitHub Pages:

## 📋 Prerequisites
- A GitHub account ([sign up here](https://github.com/join) if you don't have one)
- Git installed on your computer

## 🎯 Deployment Steps

### Step 1: Create a GitHub Repository

1. Go to [GitHub](https://github.com) and sign in
2. Click the **"+"** icon in the top-right corner
3. Select **"New repository"**
4. Fill in the details:
   - **Repository name:** `task-manager` (or any name you prefer)
   - **Description:** "A professional task management web application"
   - **Visibility:** Public (required for free GitHub Pages)
   - **DO NOT** initialize with README (we already have files)
5. Click **"Create repository"**

### Step 2: Upload Your Files to GitHub

#### Option A: Using GitHub Desktop (Easiest)
1. Download and install [GitHub Desktop](https://desktop.github.com/)
2. Open GitHub Desktop
3. Click **"Add"** → **"Add Existing Repository"**
4. Browse to your project folder: `C:\Users\kanta\OneDrive\Documents\projects\task-manager`
5. Click **"Publish repository"**
6. Push your files to GitHub

#### Option B: Using Git Command Line
Open PowerShell in your project folder and run:

```bash
# Initialize git repository
git init

# Add all files
git add .

# Commit files
git commit -m "Initial commit: Professional task management system"

# Add remote repository (replace YOUR_USERNAME with your GitHub username)
git remote add origin https://github.com/YOUR_USERNAME/task-manager.git

# Push to GitHub
git branch -M main
git push -u origin main
```

### Step 3: Enable GitHub Pages

1. Go to your repository on GitHub
2. Click **"Settings"** (top menu)
3. In the left sidebar, click **"Pages"**
4. Under **"Source"**, select:
   - **Branch:** `main`
   - **Folder:** `/ (root)`
5. Click **"Save"**
6. Wait 1-2 minutes for deployment

### Step 4: Access Your Live Site

Your site will be available at:
```
https://YOUR_USERNAME.github.io/task-manager/
```

Replace `YOUR_USERNAME` with your actual GitHub username.

## 🎉 That's It!

Your task manager is now live on the internet! Share the link with anyone.

## 📝 Important Notes

### ✅ What Works on GitHub Pages
- ✅ All features work perfectly
- ✅ Tasks are saved in browser localStorage
- ✅ Dark/Light theme toggle
- ✅ All animations and styling
- ✅ Notifications and reminders

### ⚠️ Important to Know
- **Data is local:** Each user's tasks are saved only in their own browser
- **No sync:** Tasks won't sync across devices (it's client-side only)
- **Browser storage:** Clearing browser data will delete tasks
- **No database:** This is a static site (intentionally simple)

## 🔄 Updating Your Site

Whenever you make changes:

**Using GitHub Desktop:**
1. Open GitHub Desktop
2. Write a commit message
3. Click "Commit to main"
4. Click "Push origin"

**Using Git Command Line:**
```bash
git add .
git commit -m "Description of your changes"
git push
```

GitHub Pages will automatically update in 1-2 minutes.

## 🌐 Custom Domain (Optional)

Want to use your own domain like `tasks.yourdomain.com`?

1. In repository settings → Pages
2. Enter your custom domain
3. Update your domain's DNS settings (check GitHub's guide)

## 🆘 Troubleshooting

### Site not showing up?
- Wait 2-3 minutes after enabling Pages
- Check the URL is correct
- Ensure repository is Public

### Files not updating?
- Hard refresh: `Ctrl + Shift + R` (Windows) or `Cmd + Shift + R` (Mac)
- Clear browser cache
- Wait a few minutes for GitHub to rebuild

### 404 Error?
- Verify repository name matches the URL
- Check that `index.html` is in the root folder
- Ensure Pages is enabled in Settings

## 📞 Need Help?

Check the [GitHub Pages documentation](https://docs.github.com/en/pages) or create an issue in your repository.

---

**🎊 Congratulations!** Your professional task management system is now live on the web!
