# Admin Credentials

## Default Admin Account

The system automatically creates an admin account on first startup with these credentials:

**Email:** `admin@verification.com`  
**Password:** `admin123`

## How to Login

1. Go to the login page: `http://localhost:3000/login.html`
2. Enter the admin credentials above
3. You'll be automatically redirected to the Admin Panel

## Change Admin Credentials

You can change the admin credentials by updating your `.env` file:

```env
ADMIN_EMAIL=your-admin-email@example.com
ADMIN_PASSWORD=your-secure-password
```

Then restart the server. The admin account will be updated automatically.

## Create Additional Admin Users

### Method 1: Through Admin Panel
1. Login as admin
2. Go to Admin Panel → Users tab
3. Find the user you want to make admin
4. Change their role from "User" to "Admin" using the dropdown

### Method 2: Through Database
You can also manually update a user's role in MongoDB:

```javascript
// In MongoDB shell or MongoDB Compass
db.users.updateOne(
  { email: "user@example.com" },
  { $set: { role: "admin" } }
)
```

## Admin Features

As an admin, you can:
- ✅ Access Admin Panel (`/admin.html`)
- ✅ View all users, certificates, and verifications
- ✅ Verify certificates on blockchain
- ✅ Manage user roles
- ✅ View audit logs
- ✅ Delete users

## Security Note

⚠️ **Important:** Change the default admin password after first login for security!

The default password is only for initial setup and should be changed immediately in production.

