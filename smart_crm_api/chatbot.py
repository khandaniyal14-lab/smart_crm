import frappe
from frappe import _

def get_context(context):
    context.no_cache = 1

@frappe.whitelist()
def process_message(message, doctype=None, docname=None):
    """Process chatbot messages"""
    try:
        message = message.lower().strip()
        
        if "lead" in message:
            if doctype == "Lead" and docname:
                lead = frappe.get_doc("Lead", docname)
                return {
                    "message": f"I see you're working with lead: {lead.lead_name} (Status: {lead.status}). How can I help?",
                    "reference_doctype": doctype,
                    "reference_name": docname
                }
            else:
                open_leads = frappe.db.count("Lead", {"status": "Open"})
                return {
                    "message": f"There are {open_leads} open leads in the system.",
                    "reference_doctype": doctype,
                    "reference_name": docname
                }
        
        elif "help" in message:
            return {
                "message": "I can help with: <br>- Lead information<br>- Status updates<br>- Creating tasks",
                "reference_doctype": doctype,
                "reference_name": docname
            }
            
        return {
            "message": "I'm your CRM assistant. Ask me about leads, tasks, or opportunities.",
            "reference_doctype": doctype,
            "reference_name": docname
        }
        
    except Exception as e:
        frappe.log_error(_("Chatbot Error"), e)
        return {"message": "Sorry, I encountered an error. Please try again."}