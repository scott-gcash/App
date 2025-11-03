# 🔧 Enable Generative AI API - Complete Guide

## Issue
```
404 Not Found - Publisher Model `gemini-1.5-flash` was not found
```

## Root Cause
Your Google Cloud project doesn't have access to Vertex AI's generative models. This requires enabling specific APIs.

---

## ✅ Solution: Enable Required APIs

### Step 1: Enable Generative Language API

**Quick Link:**
https://console.cloud.google.com/apis/library/generativelanguage.googleapis.com?project=focus-cairn-476401-n3

**Manual Steps:**
1. Go to Google Cloud Console
2. Navigate to **APIs & Services** > **Library**
3. Search: "Generative Language API"
4. Click **ENABLE**

### Step 2: Enable Vertex AI API

**Quick Link:**
https://console.cloud.google.com/apis/library/aiplatform.googleapis.com?project=focus-cairn-476401-n3

**Manual Steps:**
1. In the API Library
2. Search: "Vertex AI API"
3. Click **ENABLE**

### Step 3: Enable AI Platform API (Legacy)

**Quick Link:**
https://console.cloud.google.com/apis/library/ml.googleapis.com?project=focus-cairn-476401-n3

Click **ENABLE**

---

## 🔐 Step 4: Verify Service Account Permissions

### Check Permissions:
1. Go to: https://console.cloud.google.com/iam-admin/serviceaccounts?project=focus-cairn-476401-n3
2. Find: `vertex-ai-user@focus-cairn-476401-n3.iam.gserviceaccount.com`
3. Click on it
4. Click **"PERMISSIONS"** or **"GRANT ACCESS"**

### Required Roles:
- ✅ **Vertex AI User** (`roles/aiplatform.user`)
- ✅ **Service Account Token Creator** (optional, for advanced features)

### Add Missing Roles:
1. Click **"GRANT ACCESS"** at the top
2. Enter your service account email
3. Select role: **Vertex AI User**
4. Click **SAVE**

---

## ⏰ Step 5: Wait for Propagation

After enabling APIs, wait **2-3 minutes** for changes to propagate through Google's systems.

---

## 🧪 Step 6: Test Your Setup

### Restart Server:
```bash
# Stop server (Ctrl+C)
npm start
```

### Test AI Assistant:
1. Open: http://localhost:3000
2. Click "AI Assistant"
3. Ask: "How can I grow my business?"
4. You should get a response! 🎉

---

## 🔍 Verify API Status

Check if APIs are enabled:
1. Go to: https://console.cloud.google.com/apis/dashboard?project=focus-cairn-476401-n3
2. Look for:
   - ✅ Generative Language API
   - ✅ Vertex AI API
   - ✅ Cloud Text-to-Speech API (for voice)

---

## 🆘 If Still Not Working

### Option 1: Check API Quotas
1. Go to: https://console.cloud.google.com/iam-admin/quotas?project=focus-cairn-476401-n3
2. Search: "Vertex AI"
3. Make sure quotas are not at 0

### Option 2: Verify Billing
1. Go to: https://console.cloud.google.com/billing?project=focus-cairn-476401-n3
2. Ensure billing is **ACTIVE**
3. Check that you have credits or payment method

### Option 3: Check Region Availability
Some models might not be available in all regions. Try changing region in `gcp.env`:

```env
# Try different regions:
VERTEX_AI_LOCATION=us-central1    # ✅ Most models available
# or
VERTEX_AI_LOCATION=us-east4       # ✅ Alternative
# or
VERTEX_AI_LOCATION=europe-west1   # ✅ EU option
```

---

## 🎯 Alternative: Use Google AI Studio API

If Vertex AI continues to have issues, we can switch to the simpler Google AI Studio API:

### Get API Key:
1. Go to: https://aistudio.google.com/app/apikey
2. Click **"Create API Key"**
3. Copy the key

### Update Configuration:
Use the API key instead of service account (simpler setup).

---

## 📊 Expected Results

After enabling all APIs, you should see:

**Server Console:**
```
✓ Vertex AI configured successfully
✓ Project ID: focus-cairn-476401-n3
✓ Location: us-central1
✓ Credentials file found
```

**AI Assistant:**
- Responds to questions
- Provides business advice
- Gives detailed, intelligent answers

---

## 📋 Checklist

Before testing, verify:
- [ ] Generative Language API enabled
- [ ] Vertex AI API enabled
- [ ] Billing is active
- [ ] Service account has "Vertex AI User" role
- [ ] Waited 2-3 minutes after enabling APIs
- [ ] Server restarted

---

## 🔗 Quick Links for Your Project

- **API Library**: https://console.cloud.google.com/apis/library?project=focus-cairn-476401-n3
- **API Dashboard**: https://console.cloud.google.com/apis/dashboard?project=focus-cairn-476401-n3
- **IAM & Service Accounts**: https://console.cloud.google.com/iam-admin/serviceaccounts?project=focus-cairn-476401-n3
- **Billing**: https://console.cloud.google.com/billing?project=focus-cairn-476401-n3
- **Vertex AI Dashboard**: https://console.cloud.google.com/vertex-ai?project=focus-cairn-476401-n3

---

## ✅ Summary

**Issue:** Model not found (404)
**Cause:** APIs not enabled
**Solution:** Enable Generative Language API + Vertex AI API
**Time:** 2-3 minutes to propagate
**Test:** Restart server and try AI assistant

**This should fix the 404 error!** 🚀



