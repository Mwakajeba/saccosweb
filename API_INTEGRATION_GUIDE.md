# API Integration Guide - Tanzania Loan Management System

## Overview
Your Laravel API has been integrated with the React frontend. Here's what has been set up:

## ✅ Completed Setup

### 1. API Service (`app/services/api.ts`)
Created a centralized API service that handles all backend communication with:
- Base URL: `https://epm.smartsoft.co.tz/api`
- All endpoint methods (login, loans, products, profile, etc.)
- Local storage helpers for user session management

### 2. Login Page Integration
Updated `/app/routes/login.tsx` to:
- Call real Laravel API `/api/login` endpoint
- Store user data in localStorage on successful login
- Show loading states and error messages
- Redirect to dashboard after authentication

## 🔄 Next Steps (Manual Integration Needed)

### Update Dashboard to Show Real Loan Products

Replace the hardcoded loan cards in `dashboard.tsx` (around line 206-353) with:

```tsx
{/* Loan Grid */}
<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
  {loading ? (
    // Loading state
    [1, 2, 3].map((i) => (
      <div key={i} className="bg-white dark:bg-[#101722] border border-[#e7ecf4] dark:border-slate-800 rounded-xl overflow-hidden shadow-sm animate-pulse">
        <div className="h-40 bg-slate-200 dark:bg-slate-700"></div>
        <div className="p-6 space-y-4">
          <div className="h-6 bg-slate-200 dark:bg-slate-700 rounded"></div>
          <div className="h-20 bg-slate-200 dark:bg-slate-700 rounded"></div>
          <div className="h-10 bg-slate-200 dark:bg-slate-700 rounded"></div>
        </div>
      </div>
    ))
  ) : products.length === 0 ? (
    <div className="col-span-full text-center py-12">
      <span className="material-symbols-outlined text-6xl text-slate-300 dark:text-slate-700 mb-4">inventory_2</span>
      <p className="text-slate-500 dark:text-slate-400">No loan products available at the moment.</p>
    </div>
  ) : (
    products.map((product) => (
      <div key={product.id} className="group bg-white dark:bg-[#101722] border border-[#e7ecf4] dark:border-slate-800 rounded-xl overflow-hidden shadow-sm hover:shadow-md transition-shadow">
        <div className="h-40 w-full bg-gradient-to-br from-[#13EC5B]/20 to-[#13EC5B]/5 flex items-center justify-center">
          <span className="material-symbols-outlined text-6xl text-[#13EC5B]">
            {product.product_type.includes('personal') ? 'person' : 
             product.product_type.includes('business') ? 'storefront' : 'emergency'}
          </span>
        </div>
        <div className="p-6">
          <div className="flex items-center gap-2 mb-3">
            <span className="material-symbols-outlined text-[#13EC5B]">
              {product.product_type.includes('personal') ? 'person' : 
               product.product_type.includes('business') ? 'storefront' : 'emergency'}
            </span>
            <h3 className="text-xl font-bold text-[#0d131c] dark:text-white">{product.name}</h3>
          </div>
          <div className="grid grid-cols-2 gap-y-4 gap-x-2 mb-6 border-y border-[#f0f4f8] dark:border-slate-800 py-4">
            <div>
              <p className="text-[#496c9c] dark:text-slate-400 text-xs font-semibold uppercase">Interest Rate</p>
              <p className="text-[#0d131c] dark:text-white text-lg font-bold">
                {product.default_interest_rate}% 
                <span className="text-sm font-medium text-slate-400"> {product.interest_cycle}</span>
              </p>
            </div>
            <div>
              <p className="text-[#496c9c] dark:text-slate-400 text-xs font-semibold uppercase">Max Amount</p>
              <p className="text-[#0d131c] dark:text-white text-lg font-bold">
                {formatCurrency(product.max_amount)}
              </p>
            </div>
            <div>
              <p className="text-[#496c9c] dark:text-slate-400 text-xs font-semibold uppercase">Min Amount</p>
              <p className="text-[#0d131c] dark:text-white text-lg font-bold">
                {formatCurrency(product.min_amount)}
              </p>
            </div>
            <div>
              <p className="text-[#496c9c] dark:text-slate-400 text-xs font-semibold uppercase">Max Tenure</p>
              <p className="text-[#0d131c] dark:text-white text-lg font-bold">
                {product.max_period} Months
              </p>
            </div>
          </div>
          <button className="w-full bg-[#13EC5B] hover:bg-[#13EC5B]/90 text-white font-bold py-3 rounded-lg transition-colors flex items-center justify-center gap-2">
            Apply Now
            <span className="material-symbols-outlined text-sm">arrow_forward</span>
          </button>
        </div>
      </div>
    ))
  )}
</div>
```

### Update My Loans Page

In `app/routes/my-loans.tsx`, add these changes:

1. Import API service at the top:
```tsx
import { api, storage } from '../services/api';
```

2. Add state for real loans data:
```tsx
const [loans, setLoans] = useState([]);
const [loading, setLoading] = useState(true);
const [userData, setUserData] = useState<any>(null);
```

3. Fetch loans on component mount:
```tsx
useEffect(() => {
  const user = storage.getUser();
  if (!user) {
    navigate('/login');
    return;
  }
  setUserData(user);
  fetchLoans(user.user_id);
}, []);

const fetchLoans = async (customerId: number) => {
  try {
    setLoading(true);
    const response = await api.getLoans(customerId);
    if (response.status === 200) {
      setLoans(response.loans);
    }
  } catch (error) {
    console.error('Error fetching loans:', error);
  } finally {
    setLoading(false);
  }
};
```

4. Map real loans data to the table rows (replace hardcoded rows)

### Update Profile Page

In `app/routes/profile.tsx`, add:

```tsx
useEffect(() => {
  const user = storage.getUser();
  if (!user) {
    navigate('/login');
    return;
  }
  fetchProfile(user.user_id);
}, []);

const fetchProfile = async (customerId: number) => {
  try {
    const response = await api.getProfile(customerId);
    if (response.status === 200) {
      // Update form fields with customer data
      setFormData({
        fullName: response.customer.name,
        phone: response.customer.phone1?.replace('255', '') || '',
        gender: response.customer.sex || 'male',
        region: response.customer.region || 'dar',
        district: response.customer.district || 'kinondoni',
      });
    }
  } catch (error) {
    console.error('Error fetching profile:', error);
  }
};
```

## 📝 Available API Endpoints

All endpoints are documented in `app/services/api.ts`:

- `login(username, password)` - Authenticate user
- `getProfile(customerId)` - Get customer profile
- `getLoans(customerId)` - Get customer loans
- `getLoanProducts()` - Get all loan products
- `submitLoanApplication(data)` - Submit new loan
- `uploadLoanDocument(...)` - Upload KYC documents
- `getContributions(customerId)` - Get contributions
- `getShares(customerId)` - Get shares
- `getGroupMembers(customerId)` - Get group members
- `submitComplain(...)` - Submit complaint
- `getAnnouncements(customerId)` - Get announcements

## 🔐 Authentication Flow

1. User logs in → API validates credentials
2. User data stored in localStorage
3. Each protected page checks for auth on mount
4. Redirects to login if not authenticated
5. Logout clears localStorage

## 🚀 Testing

1. Start your React dev server: `npm run dev`
2. Navigate to login page
3. Enter valid credentials from your Laravel database
4. Check browser console for API responses
5. Verify data is displayed correctly

## 💡 Tips

- Use browser DevTools Network tab to debug API calls
- Check localStorage for stored user data
- All API errors are logged to console
- Add error boundaries for production use
- Consider adding a global loading/error state context

## 📞 Support

If you encounter CORS issues, ensure your Laravel API has proper CORS headers configured in `config/cors.php`.
