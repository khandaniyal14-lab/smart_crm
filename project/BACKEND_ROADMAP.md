# ERPNext Smart CRM Backend Development Roadmap

## 🎯 Overview
This roadmap provides a complete guide to building the backend infrastructure for your Smart CRM system using ERPNext and Frappe Framework. Follow this step-by-step guide to create a production-ready CRM with AI capabilities.

## 📋 Prerequisites
- Python 3.8+
- Node.js 14+
- MariaDB/MySQL
- Redis
- Basic knowledge of Frappe Framework
- OpenAI API key (for AI features)

---

## 🗓️ Week 1: ERPNext Foundation Setup

### Day 1-2: Environment Setup
```bash
# Install Bench
pip3 install frappe-bench

# Initialize bench
bench init erp-crm-bench --frappe-branch version-14
cd erp-crm-bench

# Create new site
bench new-site crm.site
bench use crm.site

# Install ERPNext
bench get-app erpnext --branch version-14
bench --site crm.site install-app erpnext
```

### Day 3-4: Custom App Creation
```bash
# Create Smart CRM app
bench new-app smart_crm
bench --site crm.site install-app smart_crm

# App structure
smart_crm/
├── smart_crm/
│   ├── chatbot/
│   ├── complaints/
│   ├── lead_manager/
│   ├── uploads_rag/
│   ├── ai_agent/
│   ├── rest_api/
│   └── config/
```

### Day 5-7: User Roles & Permissions
```python
# In smart_crm/fixtures/custom_role.json
[
    {
        "doctype": "Role",
        "role_name": "CRM Admin",
        "desk_access": 1
    },
    {
        "doctype": "Role", 
        "role_name": "CRM Employee",
        "desk_access": 1
    },
    {
        "doctype": "Role",
        "role_name": "CRM Customer", 
        "desk_access": 0
    }
]
```

---

## 🗓️ Week 2: Core Doctypes & Database Design

### Lead Manager Module
```python
# smart_crm/lead_manager/doctype/enhanced_lead/enhanced_lead.json
{
    "doctype": "DocType",
    "name": "Enhanced Lead",
    "module": "Lead Manager",
    "fields": [
        {
            "fieldname": "lead_name",
            "fieldtype": "Data",
            "label": "Lead Name",
            "reqd": 1
        },
        {
            "fieldname": "company_name", 
            "fieldtype": "Data",
            "label": "Company Name"
        },
        {
            "fieldname": "email",
            "fieldtype": "Data",
            "label": "Email",
            "options": "Email"
        },
        {
            "fieldname": "phone",
            "fieldtype": "Data", 
            "label": "Phone"
        },
        {
            "fieldname": "status",
            "fieldtype": "Select",
            "label": "Status",
            "options": "New\nContacted\nQualified\nClosed",
            "default": "New"
        },
        {
            "fieldname": "source",
            "fieldtype": "Select",
            "label": "Source",
            "options": "Website\nLinkedIn\nReferral\nCold Call\nEmail Campaign"
        },
        {
            "fieldname": "assigned_to",
            "fieldtype": "Link",
            "label": "Assigned To",
            "options": "User"
        },
        {
            "fieldname": "priority",
            "fieldtype": "Select", 
            "label": "Priority",
            "options": "Low\nMedium\nHigh",
            "default": "Medium"
        },
        {
            "fieldname": "estimated_value",
            "fieldtype": "Currency",
            "label": "Estimated Value"
        },
        {
            "fieldname": "notes",
            "fieldtype": "Text Editor",
            "label": "Notes"
        }
    ],
    "permissions": [
        {
            "role": "CRM Admin",
            "read": 1,
            "write": 1,
            "create": 1,
            "delete": 1
        },
        {
            "role": "CRM Employee", 
            "read": 1,
            "write": 1,
            "create": 1
        }
    ]
}
```

### Complaints Module
```python
# smart_crm/complaints/doctype/complaint/complaint.json
{
    "doctype": "DocType",
    "name": "Complaint",
    "module": "Complaints",
    "fields": [
        {
            "fieldname": "title",
            "fieldtype": "Data",
            "label": "Title",
            "reqd": 1
        },
        {
            "fieldname": "description",
            "fieldtype": "Text Editor",
            "label": "Description",
            "reqd": 1
        },
        {
            "fieldname": "customer",
            "fieldtype": "Link",
            "label": "Customer",
            "options": "Customer"
        },
        {
            "fieldname": "priority",
            "fieldtype": "Select",
            "label": "Priority", 
            "options": "Low\nMedium\nHigh\nCritical",
            "default": "Medium"
        },
        {
            "fieldname": "status",
            "fieldtype": "Select",
            "label": "Status",
            "options": "Open\nAssigned\nIn Progress\nResolved\nClosed",
            "default": "Open"
        },
        {
            "fieldname": "assigned_to",
            "fieldtype": "Link",
            "label": "Assigned To",
            "options": "User"
        },
        {
            "fieldname": "resolution_notes",
            "fieldtype": "Text Editor",
            "label": "Resolution Notes"
        },
        {
            "fieldname": "attachments",
            "fieldtype": "Table",
            "label": "Attachments",
            "options": "Complaint Attachment"
        }
    ]
}
```

### Document Upload Module
```python
# smart_crm/uploads_rag/doctype/document_upload/document_upload.json
{
    "doctype": "DocType",
    "name": "Document Upload",
    "module": "Uploads Rag",
    "fields": [
        {
            "fieldname": "file_name",
            "fieldtype": "Data",
            "label": "File Name",
            "reqd": 1
        },
        {
            "fieldname": "file_url",
            "fieldtype": "Attach",
            "label": "File URL"
        },
        {
            "fieldname": "file_type",
            "fieldtype": "Data",
            "label": "File Type"
        },
        {
            "fieldname": "file_size",
            "fieldtype": "Int",
            "label": "File Size (bytes)"
        },
        {
            "fieldname": "processing_status",
            "fieldtype": "Select",
            "label": "Processing Status",
            "options": "Uploaded\nProcessing\nProcessed\nFailed",
            "default": "Uploaded"
        },
        {
            "fieldname": "vector_indexed",
            "fieldtype": "Check",
            "label": "Vector Indexed"
        },
        {
            "fieldname": "content_preview",
            "fieldtype": "Text",
            "label": "Content Preview"
        }
    ]
}
```

---

## 🗓️ Week 3: AI Integration & RAG Implementation

### Day 1-3: RAG Setup
```python
# smart_crm/uploads_rag/rag_processor.py
import frappe
from langchain.document_loaders import PyPDFLoader, TextLoader
from langchain.text_splitter import RecursiveCharacterTextSplitter
from langchain.embeddings import OpenAIEmbeddings
from langchain.vectorstores import FAISS
import os

class RAGProcessor:
    def __init__(self):
        self.embeddings = OpenAIEmbeddings(
            openai_api_key=frappe.conf.get("openai_api_key")
        )
        self.text_splitter = RecursiveCharacterTextSplitter(
            chunk_size=1000,
            chunk_overlap=200
        )
        
    def process_document(self, doc_name):
        """Process uploaded document for RAG"""
        doc = frappe.get_doc("Document Upload", doc_name)
        
        try:
            # Update status
            doc.processing_status = "Processing"
            doc.save()
            
            # Load document
            file_path = frappe.get_site_path() + doc.file_url
            
            if doc.file_type.lower() == 'pdf':
                loader = PyPDFLoader(file_path)
            else:
                loader = TextLoader(file_path)
                
            documents = loader.load()
            
            # Split text
            texts = self.text_splitter.split_documents(documents)
            
            # Create embeddings and store in vector DB
            vector_store = FAISS.from_documents(texts, self.embeddings)
            
            # Save vector store
            vector_path = f"./vector_stores/{doc_name}"
            vector_store.save_local(vector_path)
            
            # Update document
            doc.processing_status = "Processed"
            doc.vector_indexed = 1
            doc.content_preview = texts[0].page_content[:500] if texts else ""
            doc.save()
            
            return True
            
        except Exception as e:
            doc.processing_status = "Failed"
            doc.save()
            frappe.log_error(f"RAG Processing Error: {str(e)}")
            return False
```

### Day 4-5: Chatbot Implementation
```python
# smart_crm/chatbot/doctype/chat_log/chat_log.json
{
    "doctype": "DocType",
    "name": "Chat Log",
    "module": "Chatbot",
    "fields": [
        {
            "fieldname": "user",
            "fieldtype": "Link",
            "label": "User",
            "options": "User"
        },
        {
            "fieldname": "message",
            "fieldtype": "Text",
            "label": "User Message"
        },
        {
            "fieldname": "response",
            "fieldtype": "Text",
            "label": "Bot Response"
        },
        {
            "fieldname": "context_used",
            "fieldtype": "Text",
            "label": "RAG Context Used"
        },
        {
            "fieldname": "timestamp",
            "fieldtype": "Datetime",
            "label": "Timestamp",
            "default": "now"
        }
    ]
}
```

```python
# smart_crm/chatbot/chatbot_service.py
import frappe
from langchain.llms import OpenAI
from langchain.chains import RetrievalQA
from langchain.vectorstores import FAISS
from langchain.embeddings import OpenAIEmbeddings

class ChatbotService:
    def __init__(self):
        self.llm = OpenAI(
            temperature=0.7,
            openai_api_key=frappe.conf.get("openai_api_key")
        )
        self.embeddings = OpenAIEmbeddings(
            openai_api_key=frappe.conf.get("openai_api_key")
        )
        
    def get_response(self, user_message, user=None):
        """Generate AI response using RAG"""
        try:
            # Load vector stores
            vector_stores = self._load_vector_stores()
            
            if vector_stores:
                # Create retrieval chain
                qa_chain = RetrievalQA.from_chain_type(
                    llm=self.llm,
                    chain_type="stuff",
                    retriever=vector_stores.as_retriever(search_kwargs={"k": 3})
                )
                
                # Get response
                response = qa_chain.run(user_message)
                context = self._get_relevant_context(user_message, vector_stores)
            else:
                # Fallback response without RAG
                response = self._get_fallback_response(user_message)
                context = ""
            
            # Log conversation
            self._log_conversation(user, user_message, response, context)
            
            return response
            
        except Exception as e:
            frappe.log_error(f"Chatbot Error: {str(e)}")
            return "I apologize, but I'm experiencing technical difficulties. Please try again later."
    
    def _load_vector_stores(self):
        """Load all processed vector stores"""
        try:
            # Get all processed documents
            processed_docs = frappe.get_all(
                "Document Upload",
                filters={"vector_indexed": 1},
                fields=["name"]
            )
            
            if not processed_docs:
                return None
                
            # Load and merge vector stores
            vector_stores = []
            for doc in processed_docs:
                vector_path = f"./vector_stores/{doc.name}"
                if os.path.exists(vector_path):
                    vs = FAISS.load_local(vector_path, self.embeddings)
                    vector_stores.append(vs)
            
            if vector_stores:
                # Merge all vector stores
                merged_vs = vector_stores[0]
                for vs in vector_stores[1:]:
                    merged_vs.merge_from(vs)
                return merged_vs
                
        except Exception as e:
            frappe.log_error(f"Vector Store Loading Error: {str(e)}")
            
        return None
    
    def _get_fallback_response(self, message):
        """Generate response without RAG context"""
        # Simple keyword-based responses
        message_lower = message.lower()
        
        if any(word in message_lower for word in ['complaint', 'issue', 'problem']):
            return "I can help you with complaints. Would you like me to check your existing complaints or create a new one?"
        elif any(word in message_lower for word in ['lead', 'prospect', 'customer']):
            return "I can assist with lead management. Would you like to see your current leads or add a new one?"
        elif any(word in message_lower for word in ['document', 'file', 'upload']):
            return "I can help with document management. You can upload files for processing and search through your knowledge base."
        else:
            return "I'm here to help with your CRM needs. You can ask me about leads, complaints, documents, or any other CRM-related questions."
    
    def _log_conversation(self, user, message, response, context):
        """Log conversation to database"""
        chat_log = frappe.new_doc("Chat Log")
        chat_log.user = user or frappe.session.user
        chat_log.message = message
        chat_log.response = response
        chat_log.context_used = context
        chat_log.insert(ignore_permissions=True)
```

### Day 6-7: Background Processing
```python
# smart_crm/uploads_rag/background_jobs.py
import frappe
from frappe.utils.background_jobs import enqueue

def process_document_async(doc_name):
    """Queue document processing"""
    enqueue(
        'smart_crm.uploads_rag.rag_processor.RAGProcessor.process_document',
        doc_name=doc_name,
        queue='long',
        timeout=300
    )

# Hook in document upload
def on_document_upload(doc, method):
    """Trigger when document is uploaded"""
    if method == "after_insert":
        process_document_async(doc.name)
```

---

## 🗓️ Week 4: AI Agent & Automation

### Day 1-3: AI Agent Core
```python
# smart_crm/ai_agent/agent_core.py
import frappe
from datetime import datetime, timedelta
from frappe.utils import now_datetime, add_days

class AIAgent:
    def __init__(self):
        self.enabled = frappe.conf.get("ai_agent_enabled", True)
        
    def run_daily_tasks(self):
        """Run all daily AI agent tasks"""
        if not self.enabled:
            return
            
        try:
            self.auto_assign_leads()
            self.send_follow_up_reminders()
            self.escalate_overdue_complaints()
            self.generate_daily_summary()
            
        except Exception as e:
            frappe.log_error(f"AI Agent Error: {str(e)}")
    
    def auto_assign_leads(self):
        """Automatically assign new leads"""
        # Get unassigned leads
        unassigned_leads = frappe.get_all(
            "Enhanced Lead",
            filters={"assigned_to": ["is", "not set"], "status": "New"},
            fields=["name", "source", "priority"]
        )
        
        for lead in unassigned_leads:
            # Get best assignee based on workload and territory
            assignee = self._get_best_assignee(lead)
            
            if assignee:
                # Update lead
                lead_doc = frappe.get_doc("Enhanced Lead", lead.name)
                lead_doc.assigned_to = assignee
                lead_doc.save()
                
                # Log action
                self._log_agent_action(
                    f"Auto-assigned lead {lead.name} to {assignee}",
                    "assignment"
                )
    
    def send_follow_up_reminders(self):
        """Send reminders for overdue follow-ups"""
        # Get leads that need follow-up
        overdue_leads = frappe.db.sql("""
            SELECT name, assigned_to, lead_name
            FROM `tabEnhanced Lead`
            WHERE status IN ('Contacted', 'Qualified')
            AND DATEDIFF(NOW(), modified) > 3
            AND assigned_to IS NOT NULL
        """, as_dict=True)
        
        for lead in overdue_leads:
            # Send notification
            self._send_notification(
                lead.assigned_to,
                f"Follow-up reminder for lead: {lead.lead_name}",
                f"Lead {lead.name} needs follow-up action"
            )
            
            # Log action
            self._log_agent_action(
                f"Sent follow-up reminder for lead {lead.name}",
                "reminder"
            )
    
    def escalate_overdue_complaints(self):
        """Escalate overdue complaints"""
        # Get overdue complaints
        overdue_complaints = frappe.db.sql("""
            SELECT name, title, assigned_to, priority
            FROM `tabComplaint`
            WHERE status IN ('Open', 'Assigned', 'In Progress')
            AND DATEDIFF(NOW(), creation) > 
                CASE 
                    WHEN priority = 'Critical' THEN 1
                    WHEN priority = 'High' THEN 2
                    WHEN priority = 'Medium' THEN 5
                    ELSE 7
                END
        """, as_dict=True)
        
        for complaint in overdue_complaints:
            # Get supervisor
            supervisor = self._get_supervisor(complaint.assigned_to)
            
            if supervisor:
                # Send escalation notification
                self._send_notification(
                    supervisor,
                    f"Complaint escalation: {complaint.title}",
                    f"Complaint {complaint.name} is overdue and needs attention"
                )
                
                # Log action
                self._log_agent_action(
                    f"Escalated overdue complaint {complaint.name} to {supervisor}",
                    "escalation"
                )
    
    def _get_best_assignee(self, lead):
        """Find best assignee for lead based on workload"""
        # Get all CRM employees
        employees = frappe.get_all(
            "User",
            filters={"enabled": 1},
            fields=["name", "full_name"]
        )
        
        # Filter employees with CRM Employee role
        crm_employees = []
        for emp in employees:
            user_roles = frappe.get_roles(emp.name)
            if "CRM Employee" in user_roles:
                # Get current workload
                workload = frappe.db.count(
                    "Enhanced Lead",
                    {"assigned_to": emp.name, "status": ["!=", "Closed"]}
                )
                crm_employees.append({
                    "user": emp.name,
                    "workload": workload
                })
        
        # Return employee with lowest workload
        if crm_employees:
            return min(crm_employees, key=lambda x: x["workload"])["user"]
        
        return None
    
    def _send_notification(self, user, subject, message):
        """Send notification to user"""
        notification = frappe.new_doc("Notification Log")
        notification.for_user = user
        notification.subject = subject
        notification.email_content = message
        notification.insert(ignore_permissions=True)
    
    def _log_agent_action(self, action, action_type):
        """Log AI agent action"""
        log = frappe.new_doc("AI Agent Log")
        log.action = action
        log.action_type = action_type
        log.timestamp = now_datetime()
        log.insert(ignore_permissions=True)
```

### Day 4-5: Scheduled Jobs
```python
# smart_crm/hooks.py
scheduler_events = {
    "daily": [
        "smart_crm.ai_agent.agent_core.AIAgent.run_daily_tasks"
    ],
    "hourly": [
        "smart_crm.ai_agent.agent_core.check_urgent_complaints"
    ]
}
```

### Day 6-7: Agent Configuration
```python
# smart_crm/ai_agent/doctype/ai_agent_config/ai_agent_config.json
{
    "doctype": "DocType",
    "name": "AI Agent Config",
    "module": "Ai Agent",
    "issingle": 1,
    "fields": [
        {
            "fieldname": "enabled",
            "fieldtype": "Check",
            "label": "Enable AI Agent",
            "default": 1
        },
        {
            "fieldname": "auto_assign_leads",
            "fieldtype": "Check", 
            "label": "Auto Assign Leads",
            "default": 1
        },
        {
            "fieldname": "send_reminders",
            "fieldtype": "Check",
            "label": "Send Follow-up Reminders", 
            "default": 1
        },
        {
            "fieldname": "escalate_complaints",
            "fieldtype": "Check",
            "label": "Auto Escalate Complaints",
            "default": 1
        },
        {
            "fieldname": "reminder_days",
            "fieldtype": "Int",
            "label": "Reminder After Days",
            "default": 3
        }
    ]
}
```

---

## 🗓️ Week 5: REST API Development

### Day 1-2: Authentication Setup
```python
# smart_crm/rest_api/auth.py
import frappe
from frappe import auth

def authenticate_token():
    """Authenticate API token"""
    token = frappe.get_request_header("Authorization")
    
    if not token:
        frappe.throw("Authorization token required", frappe.AuthenticationError)
    
    if token.startswith("Bearer "):
        token = token[7:]
    
    # Validate token
    user = frappe.db.get_value("User", {"api_key": token}, "name")
    
    if not user:
        frappe.throw("Invalid token", frappe.AuthenticationError)
    
    frappe.set_user(user)
    return user

def require_auth(func):
    """Decorator for API authentication"""
    def wrapper(*args, **kwargs):
        authenticate_token()
        return func(*args, **kwargs)
    return wrapper
```

### Day 3-4: Core API Endpoints
```python
# smart_crm/rest_api/api.py
import frappe
from frappe import _
from .auth import require_auth
import json

# Dashboard APIs
@frappe.whitelist(allow_guest=False)
@require_auth
def get_dashboard_stats():
    """Get dashboard statistics"""
    try:
        stats = {
            "total_leads": frappe.db.count("Enhanced Lead"),
            "active_complaints": frappe.db.count(
                "Complaint", 
                {"status": ["!=", "Resolved"]}
            ),
            "documents": frappe.db.count("Document Upload"),
            "ai_interactions": frappe.db.count("Chat Log"),
            "leads_growth": _calculate_growth("Enhanced Lead"),
            "complaints_change": _calculate_growth("Complaint"),
            "documents_today": frappe.db.count(
                "Document Upload",
                {"creation": [">=", frappe.utils.today()]}
            ),
            "ai_satisfaction": 96  # Mock value - implement actual calculation
        }
        return stats
    except Exception as e:
        frappe.log_error(f"Dashboard API Error: {str(e)}")
        return {"error": "Failed to fetch dashboard stats"}

# Lead Management APIs
@frappe.whitelist(allow_guest=False)
@require_auth
def get_leads(filters=None, fields=None):
    """Get leads with optional filters"""
    try:
        if isinstance(filters, str):
            filters = json.loads(filters)
        if isinstance(fields, str):
            fields = json.loads(fields)
            
        if not fields:
            fields = [
                "name", "lead_name", "company_name", "email", 
                "phone", "status", "source", "assigned_to", 
                "priority", "estimated_value", "creation"
            ]
        
        leads = frappe.get_all("Enhanced Lead", filters=filters, fields=fields)
        return {"data": leads}
        
    except Exception as e:
        frappe.log_error(f"Get Leads API Error: {str(e)}")
        return {"error": "Failed to fetch leads"}

@frappe.whitelist(allow_guest=False)
@require_auth
def create_lead():
    """Create new lead"""
    try:
        data = json.loads(frappe.request.data)
        
        lead = frappe.new_doc("Enhanced Lead")
        lead.update(data)
        lead.insert()
        
        return {"success": True, "data": lead.as_dict()}
        
    except Exception as e:
        frappe.log_error(f"Create Lead API Error: {str(e)}")
        return {"error": "Failed to create lead"}

@frappe.whitelist(allow_guest=False)
@require_auth
def update_lead(lead_name):
    """Update existing lead"""
    try:
        data = json.loads(frappe.request.data)
        
        lead = frappe.get_doc("Enhanced Lead", lead_name)
        lead.update(data)
        lead.save()
        
        return {"success": True, "data": lead.as_dict()}
        
    except Exception as e:
        frappe.log_error(f"Update Lead API Error: {str(e)}")
        return {"error": "Failed to update lead"}

# Complaint Management APIs
@frappe.whitelist(allow_guest=False)
@require_auth
def get_complaints(filters=None):
    """Get complaints with optional filters"""
    try:
        if isinstance(filters, str):
            filters = json.loads(filters)
            
        fields = [
            "name", "title", "description", "customer", 
            "priority", "status", "assigned_to", "creation", "modified"
        ]
        
        complaints = frappe.get_all("Complaint", filters=filters, fields=fields)
        return {"data": complaints}
        
    except Exception as e:
        frappe.log_error(f"Get Complaints API Error: {str(e)}")
        return {"error": "Failed to fetch complaints"}

@frappe.whitelist(allow_guest=False)
@require_auth
def create_complaint():
    """Create new complaint"""
    try:
        data = json.loads(frappe.request.data)
        
        complaint = frappe.new_doc("Complaint")
        complaint.update(data)
        complaint.insert()
        
        return {"success": True, "data": complaint.as_dict()}
        
    except Exception as e:
        frappe.log_error(f"Create Complaint API Error: {str(e)}")
        return {"error": "Failed to create complaint"}

# Chatbot APIs
@frappe.whitelist(allow_guest=False)
@require_auth
def chatbot_query():
    """Handle chatbot queries"""
    try:
        data = json.loads(frappe.request.data)
        message = data.get("message", "")
        
        if not message:
            return {"error": "Message is required"}
        
        # Import chatbot service
        from smart_crm.chatbot.chatbot_service import ChatbotService
        
        chatbot = ChatbotService()
        response = chatbot.get_response(message, frappe.session.user)
        
        return {"response": response}
        
    except Exception as e:
        frappe.log_error(f"Chatbot API Error: {str(e)}")
        return {"error": "Chatbot service unavailable"}

# Document Upload APIs
@frappe.whitelist(allow_guest=False)
@require_auth
def upload_document():
    """Handle document upload"""
    try:
        if not frappe.request.files:
            return {"error": "No file uploaded"}
        
        file = frappe.request.files['file']
        
        # Save file
        file_doc = frappe.get_doc({
            "doctype": "File",
            "file_name": file.filename,
            "content": file.read(),
            "is_private": 0
        })
        file_doc.insert()
        
        # Create document upload record
        doc_upload = frappe.new_doc("Document Upload")
        doc_upload.file_name = file.filename
        doc_upload.file_url = file_doc.file_url
        doc_upload.file_type = file.filename.split('.')[-1]
        doc_upload.file_size = len(file_doc.content)
        doc_upload.insert()
        
        return {"success": True, "data": doc_upload.as_dict()}
        
    except Exception as e:
        frappe.log_error(f"Upload Document API Error: {str(e)}")
        return {"error": "Failed to upload document"}

@frappe.whitelist(allow_guest=False)
@require_auth
def get_documents():
    """Get uploaded documents"""
    try:
        fields = [
            "name", "file_name", "file_type", "file_size",
            "processing_status", "vector_indexed", "creation"
        ]
        
        documents = frappe.get_all("Document Upload", fields=fields)
        return {"data": documents}
        
    except Exception as e:
        frappe.log_error(f"Get Documents API Error: {str(e)}")
        return {"error": "Failed to fetch documents"}

# AI Agent APIs
@frappe.whitelist(allow_guest=False)
@require_auth
def get_ai_agent_status():
    """Get AI agent status and recent activities"""
    try:
        # Get recent agent actions
        recent_actions = frappe.get_all(
            "AI Agent Log",
            fields=["action", "action_type", "timestamp"],
            order_by="timestamp desc",
            limit=10
        )
        
        # Get agent configuration
        config = frappe.get_single("AI Agent Config")
        
        return {
            "status": "active" if config.enabled else "inactive",
            "recent_actions": recent_actions,
            "config": {
                "auto_assign_leads": config.auto_assign_leads,
                "send_reminders": config.send_reminders,
                "escalate_complaints": config.escalate_complaints
            }
        }
        
    except Exception as e:
        frappe.log_error(f"AI Agent Status API Error: {str(e)}")
        return {"error": "Failed to fetch AI agent status"}

# Helper functions
def _calculate_growth(doctype):
    """Calculate growth percentage for doctype"""
    try:
        # Current month count
        current_month = frappe.db.count(
            doctype,
            {"creation": [">=", frappe.utils.get_first_day()]}
        )
        
        # Previous month count
        last_month_start = frappe.utils.add_months(frappe.utils.get_first_day(), -1)
        last_month_end = frappe.utils.add_days(frappe.utils.get_first_day(), -1)
        
        previous_month = frappe.db.count(
            doctype,
            {
                "creation": ["between", [last_month_start, last_month_end]]
            }
        )
        
        if previous_month == 0:
            return 100 if current_month > 0 else 0
            
        growth = ((current_month - previous_month) / previous_month) * 100
        return round(growth, 1)
        
    except:
        return 0
```

### Day 5-7: API Documentation & Testing
```python
# smart_crm/rest_api/endpoints.md
"""
# Smart CRM REST API Documentation

## Authentication
All API endpoints require authentication via Bearer token in the Authorization header:
```
Authorization: Bearer <your-api-token>
```

## Endpoints

### Dashboard
- GET `/api/method/smart_crm.rest_api.api.get_dashboard_stats`
  - Returns dashboard statistics

### Leads
- GET `/api/method/smart_crm.rest_api.api.get_leads`
  - Query parameters: filters, fields
- POST `/api/method/smart_crm.rest_api.api.create_lead`
  - Body: Lead data JSON
- PUT `/api/method/smart_crm.rest_api.api.update_lead`
  - Parameters: lead_name
  - Body: Updated lead data JSON

### Complaints
- GET `/api/method/smart_crm.rest_api.api.get_complaints`
- POST `/api/method/smart_crm.rest_api.api.create_complaint`

### Chatbot
- POST `/api/method/smart_crm.rest_api.api.chatbot_query`
  - Body: {"message": "Your question"}

### Documents
- POST `/api/method/smart_crm.rest_api.api.upload_document`
  - Form data with file
- GET `/api/method/smart_crm.rest_api.api.get_documents`

### AI Agent
- GET `/api/method/smart_crm.rest_api.api.get_ai_agent_status`
"""
```

---

## 🗓️ Week 6: Deployment & Production Setup

### Day 1-2: Production Configuration
```bash
# Production setup
sudo bench setup production
sudo bench setup nginx
sudo bench setup supervisor

# SSL setup
sudo bench setup lets-encrypt crm.site

# Configure site
bench --site crm.site set-config allow_cors "*"
bench --site crm.site set-config cors_headers "Content-Type,Authorization"
```

### Day 3-4: Environment Variables
```python
# site_config.json
{
    "db_name": "your_db_name",
    "db_password": "your_db_password",
    "openai_api_key": "your_openai_key",
    "ai_agent_enabled": true,
    "allow_cors": "*",
    "cors_headers": "Content-Type,Authorization"
}
```

### Day 5-7: Testing & Monitoring
```python
# smart_crm/tests/test_api.py
import unittest
import frappe
import requests

class TestSmartCRMAPI(unittest.TestCase):
    def setUp(self):
        self.base_url = "http://localhost:8000"
        self.headers = {
            "Authorization": "Bearer test-token",
            "Content-Type": "application/json"
        }
    
    def test_dashboard_stats(self):
        response = requests.get(
            f"{self.base_url}/api/method/smart_crm.rest_api.api.get_dashboard_stats",
            headers=self.headers
        )
        self.assertEqual(response.status_code, 200)
        data = response.json()
        self.assertIn("total_leads", data)
    
    def test_create_lead(self):
        lead_data = {
            "lead_name": "Test Lead",
            "company_name": "Test Company",
            "email": "test@example.com"
        }
        response = requests.post(
            f"{self.base_url}/api/method/smart_crm.rest_api.api.create_lead",
            headers=self.headers,
            json=lead_data
        )
        self.assertEqual(response.status_code, 200)
```

---

## 🚀 Deployment Checklist

### Pre-deployment
- [ ] All doctypes created and tested
- [ ] Permissions configured correctly
- [ ] API endpoints tested
- [ ] RAG system working
- [ ] AI agent scheduled jobs configured
- [ ] Error logging implemented

### Production Setup
- [ ] SSL certificate installed
- [ ] CORS configured
- [ ] Environment variables set
- [ ] Database backups scheduled
- [ ] Monitoring setup
- [ ] Log rotation configured

### Post-deployment
- [ ] API documentation published
- [ ] Frontend connected and tested
- [ ] User training completed
- [ ] Performance monitoring active
- [ ] Backup restoration tested

---

## 🔧 Configuration Files

### Nginx Configuration
```nginx
# /etc/nginx/sites-available/crm.site
server {
    listen 80;
    server_name your-domain.com;
    
    location / {
        proxy_pass http://127.0.0.1:8000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

### Supervisor Configuration
```ini
# /etc/supervisor/conf.d/frappe-bench.conf
[program:frappe-bench-web]
command=/home/frappe/frappe-bench/env/bin/gunicorn -b 127.0.0.1:8000 -w 4 --timeout 120 frappe.app:application --preload
directory=/home/frappe/frappe-bench
user=frappe
autostart=true
autorestart=true
redirect_stderr=true
stdout_logfile=/home/frappe/frappe-bench/logs/web.log
```

---

## 📊 Monitoring & Maintenance

### Daily Tasks
- Check error logs
- Monitor API response times
- Verify AI agent actions
- Review system performance

### Weekly Tasks
- Database optimization
- Log cleanup
- Backup verification
- Security updates

### Monthly Tasks
- Performance analysis
- User feedback review
- Feature usage statistics
- Capacity planning

---

## 🎯 Success Metrics

### Technical Metrics
- API response time < 200ms
- 99.9% uptime
- Zero data loss
- Automated backup success rate

### Business Metrics
- Lead conversion rate improvement
- Complaint resolution time reduction
- User satisfaction score
- AI agent automation percentage

---

This roadmap provides a comprehensive guide to building your ERPNext Smart CRM backend. Follow each week's tasks systematically, and you'll have a production-ready CRM system with advanced AI capabilities.

Remember to:
1. Test each component thoroughly before moving to the next
2. Keep detailed documentation of customizations
3. Implement proper error handling and logging
4. Follow ERPNext best practices for custom app development
5. Plan for scalability from the beginning

Good luck with your Smart CRM development! 🚀