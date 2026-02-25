# MStreet Finance — Frontend API Integration Guide

This guide provides frontend developers with everything needed to integrate the MStreet Finance Loan Application API into the client application.

**Base URL (Production):** `https://mstreetwebsiteapi.vercel.app`

---

## The Submission Flow (Important!)
Submitting a loan application is a **Two-Part Process**:

1. **Step 1:** Submit the JSON text data to create the application record. This returns an `id`.
2. **Step 2:** Use that `id` to upload the documents via multipart/form-data.

*(You cannot send files in the initial JSON request).*

---

## 1. Submit Application Data

Creates the loan application record in the database.

**Endpoint:** `POST /api/applications`  
**Content-Type:** `application/json`

### JSON Request Body

Do not send `undefined` fields. Omit optional fields if they are empty.

```json
{
  // Personal Info (Required)
  "first_name": "John",
  "last_name": "Doe",
  "phone_number": "+2348012345678", // Must include country code
  
  // Personal Info (Optional)
  "title": "Mr.", // Must be: Mr., Mrs., Miss, Dr., Chief., Ms.
  "gender": "Male", // Male or Female
  "middle_name": "Chukwu",
  "marital_status": "Single", // Single, Married, Separated, Divorced, Widowed
  "date_of_birth": "1990-01-15", // YYYY-MM-DD
  "email": "johndoe@example.com",
  "home_address": "123 Lagos St",
  "bvn": "12345678901",
  "nin": "12345678901",

  // Employment Details (Optional but usually required by UI)
  "employment_type": "employed", // 'employed' or 'self_employed'
  "employer": "Tech Corp",
  "office_email": "john@techcorp.com",
  "office_address": "45 Victoria Island",
  "nature_of_business": "Consulting",
  "business_name": "John Consulting",
  "business_address": "12 Abuja Way",

  // Next of Kin (Optional)
  "nok_first_name": "Jane",
  "nok_middle_name": "",
  "nok_last_name": "Doe",
  "nok_relationship": "Sister",
  "nok_mobile_number": "08098765432",
  "nok_email": "jane.doe@example.com",

  // Documents Info (Optional)
  "id_type": "International Passport" // International Passport, Drivers Licence, Voters card, National ID
}
```

### Success Response (201 Created)

Note the `data.id` field — you need this for the document upload step.

```json
{
  "success": true,
  "message": "Loan application submitted successfully",
  "data": {
    "id": "123e4567-e89b-12d3-a456-426614174000",
    "reference_no": "MSLA00001",
    "applicant": "John Doe",
    "phone_number": "+2348012345678",
    "status": "submitted",
    "submitted_at": "2026-02-25T10:00:00.000Z"
  }
}
```

### Error Response (400 Bad Request - Validation)

```json
{
  "success": false,
  "error": {
    "message": "Validation failed",
    "details": [
      {
        "field": "email",
        "message": "Please enter a valid email address",
        "value": "invalid-email"
      }
    ]
  }
}
```

---

## 2. Upload Documents

Uploads files associated with a specific application.

**Endpoint:** `POST /api/applications/:id/documents`  
**Content-Type:** `multipart/form-data`

Replace `:id` in the URL with the `data.id` returned from Step 1.

### Form Data Fields

All files are optional, but at least one must be provided to make this request.

| Key | Type | Constraints |
| :--- | :--- | :--- |
| `id_document` | File | Images (JPEG/PNG/WebP) or PDF. Max 5MB. |
| `utility_bill` | File | Images (JPEG/PNG/WebP) or PDF. Max 5MB. |
| `passport_photo` | File | Images (JPEG/PNG/WebP) or PDF. Max 5MB. |

### Success Response (200 OK)

```json
{
  "success": true,
  "message": "Documents uploaded successfully",
  "data": {
    "application_id": "123e4567-e89b-12d3-a456-426614174000",
    "uploaded_files": {
      "id_document_url": "loan-applications/123.../id_document.jpg",
      "utility_bill_url": "loan-applications/123.../utility_bill.pdf"
    }
  }
}
```

### Error Response (400 Bad Request)

```json
{
  "success": false,
  "error": {
    "message": "File too large. Maximum size is 5MB"
  }
}
```

---

## Example JavaScript Implementation (Fetch)

Here is a complete example of how the frontend should tie both API calls together:

```javascript
const API_URL = 'https://mstreetwebsiteapi.vercel.app';

async function submitFullApplication(jsonData, fileMap) {
  try {
    // ----------------------------------------------------
    // STEP 1: Submit JSON Data
    // ----------------------------------------------------
    const appRes = await fetch(`${API_URL}/api/applications`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(jsonData),
    });

    const appData = await appRes.json();
    
    if (!appRes.ok) throw new Error(appData.error?.message || 'Failed to submit application data');
    
    const applicationId = appData.data.id;
    const referenceNo = appData.data.reference_no;

    // ----------------------------------------------------
    // STEP 2: Upload Documents (if there are files)
    // ----------------------------------------------------
    let uploadData = null;
    const formData = new FormData();
    let hasFiles = false;

    if (fileMap.idDocument) { formData.append('id_document', fileMap.idDocument); hasFiles = true; }
    if (fileMap.utilityBill) { formData.append('utility_bill', fileMap.utilityBill); hasFiles = true; }
    if (fileMap.passportPhoto) { formData.append('passport_photo', fileMap.passportPhoto); hasFiles = true; }

    if (hasFiles) {
      const uploadRes = await fetch(`${API_URL}/api/applications/${applicationId}/documents`, {
        method: 'POST',
        // Note: Do NOT set Content-Type header manually here. 
        // Let the browser set it automatically to multipart/form-data with boundaries.
        body: formData,
      });

      uploadData = await uploadRes.json();
      if (!uploadRes.ok) throw new Error(uploadData.error?.message || 'Failed to upload documents');
    }

    return { success: true, reference: referenceNo, application: appData, uploads: uploadData };

  } catch (error) {
    console.error("Submission failed:", error);
    return { success: false, message: error.message };
  }
}
```
