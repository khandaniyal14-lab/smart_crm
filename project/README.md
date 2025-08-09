# ERPNext Smart CRM - Frontend Integration

This React frontend is designed to work seamlessly with your ERPNext Smart CRM backend. It provides a modern, responsive interface for all CRM modules.

## 🚀 Quick Setup

### 1. Environment Configuration

Copy `.env.example` to `.env` and configure your ERPNext settings:

```bash
cp .env.example .env
```

Edit `.env`:
```
VITE_ERPNEXT_URL=http://your-erpnext-server:8000
VITE_ERPNEXT_SITE=your-site-name
```

### 2. ERPNext Backend Setup

Make sure your ERPNext instance has:

1. **CORS enabled** in `site_config.json`:
```json
{
  "allow_cors": "*",
  "cors_headers": "Content-Type,Authorization"
}
```

2. **Custom Smart CRM app installed** with the REST API endpoints

3. **Token authentication enabled**:
```bash
bench --site your-site set-config allow_oauth true
```

### 3. Required ERPNext Doctypes

Your Smart CRM app should include these doctypes:

- **Lead** (ERPNext built-in)
- **Complaint** (Custom doctype)
- **FileUpload** (Custom doctype)
- **ChatLog** (Custom doctype)

### 4. Custom API Methods

Add these methods to your `smart_crm/rest_api/api.py`:

```python
import frappe
from frappe import _

@frappe.whitelist()
def chatbot_query(message):
    """Handle chatbot queries with RAG"""
    # Your RAG implementation here
    return "AI response based on your knowledge base"

@frappe.whitelist()
def get_dashboard_stats():
    """Get dashboard statistics"""
    return {
        "total_leads": frappe.db.count("Lead"),
        "active_complaints": frappe.db.count("Complaint", {"status": ["!=", "Resolved"]}),
        "documents": frappe.db.count("File"),
        "ai_interactions": frappe.db.count("ChatLog")
    }

@frappe.whitelist()
def get_ai_agent_status():
    """Get AI agent status and recent activities"""
    return {
        "status": "active",
        "recent_actions": []
    }
```

## 🔧 Features

### Authentication
- Token-based authentication with ERPNext
- Automatic token refresh
- Secure logout

### Lead Management
- Kanban board view
- Lead creation and updates
- Status tracking
- Territory-based assignment

### Complaint Management
- Priority-based filtering
- Workflow tracking
- Customer assignment
- Resolution tracking

### AI Chatbot
- RAG-powered responses
- Chat history
- File attachment support
- Real-time messaging

### Document Management
- File upload with progress
- Document processing status
- Vector indexing for RAG
- Download capabilities

### AI Agent Dashboard
- Automation status monitoring
- Recent activity tracking
- Configuration management
- Background job status

## 🛠️ Development

### Running the Frontend
```bash
npm run dev
```

### Building for Production
```bash
npm run build
```

### ERPNext Integration Testing

1. **Test API connectivity**:
```javascript
// In browser console
fetch('http://your-erpnext:8000/api/resource/Lead')
  .then(r => r.json())
  .then(console.log)
```

2. **Test authentication**:
```javascript
// Login test
fetch('http://your-erpnext:8000/api/method/login', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ usr: 'username', pwd: 'password' })
})
```

## 📱 Mobile Support

The interface is fully responsive and works on:
- Desktop (1200px+)
- Tablet (768px - 1199px)
- Mobile (320px - 767px)

## 🔒 Security

- All API calls use authentication tokens
- CORS properly configured
- Input validation on all forms
- XSS protection through React

## 🚀 Deployment

### With ERPNext
Place the built files in your ERPNext public folder:
```bash
npm run build
cp -r dist/* /path/to/erpnext/sites/assets/
```

### Standalone Deployment
Deploy to any static hosting service:
- Netlify
- Vercel
- AWS S3 + CloudFront
- Nginx

## 📞 Support

For ERPNext-specific integration issues:
1. Check ERPNext logs: `bench logs`
2. Verify API permissions in Role Permission Manager
3. Test API endpoints directly with Postman
4. Check browser network tab for CORS issues

## 🎯 Next Steps

1. **Week 1**: Set up ERPNext with Smart CRM app
2. **Week 2**: Create custom doctypes and permissions
3. **Week 3**: Implement RAG and chatbot backend
4. **Week 4**: Add AI agent automation
5. **Week 5**: Deploy and test API integration
6. **Week 6**: Launch with this frontend!

Happy coding! 🚀