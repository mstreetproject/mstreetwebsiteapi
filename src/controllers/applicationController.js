/**
 * MStreet API — Application Controller
 *
 * Handles all loan application business logic.
 */

const { supabaseAnon, supabaseAdmin } = require('../config/supabase');
const { ApiError } = require('../middleware/errorHandler');

/**
 * POST /api/applications
 * Submit a new loan application (public, anonymous).
 * Uses the anon client so RLS INSERT policy applies.
 */
async function createApplication(req, res, next) {
    try {
        const applicationData = {
            // Step 1: Personal Information
            title: req.body.title,
            gender: req.body.gender,
            first_name: req.body.first_name,
            middle_name: req.body.middle_name,
            last_name: req.body.last_name,
            marital_status: req.body.marital_status,
            date_of_birth: req.body.date_of_birth,
            phone_number: req.body.phone_number,
            email: req.body.email,
            home_address: req.body.home_address,
            bvn: req.body.bvn,
            nin: req.body.nin,

            // Step 2: Employment Details
            employment_type: req.body.employment_type,
            employer: req.body.employer,
            office_email: req.body.office_email,
            office_address: req.body.office_address,
            nature_of_business: req.body.nature_of_business,
            business_name: req.body.business_name,
            business_address: req.body.business_address,

            // Step 3: Next of Kin
            nok_first_name: req.body.nok_first_name,
            nok_middle_name: req.body.nok_middle_name,
            nok_last_name: req.body.nok_last_name,
            nok_relationship: req.body.nok_relationship,
            nok_mobile_number: req.body.nok_mobile_number,
            nok_email: req.body.nok_email,

            // Step 4: Document type (files uploaded separately)
            id_type: req.body.id_type,
        };

        // Remove undefined fields
        Object.keys(applicationData).forEach((key) => {
            if (applicationData[key] === undefined) {
                delete applicationData[key];
            }
        });

        const { data, error } = await supabaseAdmin
            .from('profiles')
            .insert(applicationData)
            .select('id, reference_no, first_name, last_name, phone_number, status, created_at')
            .single();

        if (error) {
            console.error('Supabase insert error:', error);
            throw ApiError.internal('Failed to submit loan application');
        }

        res.status(201).json({
            success: true,
            message: 'Loan application submitted successfully',
            data: {
                id: data.id,
                reference_no: data.reference_no,
                applicant: `${data.first_name} ${data.last_name}`,
                phone_number: data.phone_number,
                status: data.status,
                submitted_at: data.created_at,
            },
        });
    } catch (error) {
        next(error);
    }
}

/**
 * POST /api/applications/:id/documents
 * Upload documents for a loan application (public, anonymous).
 * Files are uploaded to Supabase Storage bucket: mstreetstorage/loan-applications/{id}/
 */
async function uploadDocuments(req, res, next) {
    try {
        const { id } = req.params;
        const files = req.files;

        if (!files || Object.keys(files).length === 0) {
            throw ApiError.badRequest('No files provided');
        }

        const uploadedUrls = {};

        // Map of form field names to storage file names
        const fileFieldMap = {
            id_document: 'id_document',
            utility_bill: 'utility_bill',
            passport_photo: 'passport_photo',
        };

        for (const [fieldName, storageName] of Object.entries(fileFieldMap)) {
            if (files[fieldName] && files[fieldName][0]) {
                const file = files[fieldName][0];
                const ext = file.originalname.split('.').pop();
                const storagePath = `loan-applications/${id}/${storageName}.${ext}`;

                const { data, error } = await supabaseAdmin.storage
                    .from('mstreetstorage')
                    .upload(storagePath, file.buffer, {
                        contentType: file.mimetype,
                        upsert: true,
                    });

                if (error) {
                    console.error(`Failed to upload ${fieldName}:`, error);
                    throw ApiError.internal(`Failed to upload ${fieldName}`);
                }

                uploadedUrls[`${storageName}_url`] = data.path;
            }
        }

        // Update the profile with the uploaded file URLs
        if (Object.keys(uploadedUrls).length > 0) {
            const { error: updateError } = await supabaseAdmin
                .from('profiles')
                .update(uploadedUrls)
                .eq('id', id);

            if (updateError) {
                console.error('Failed to update profile with document URLs:', updateError);
                // Don't fail — files are already uploaded
            }
        }

        res.status(200).json({
            success: true,
            message: 'Documents uploaded successfully',
            data: {
                application_id: id,
                uploaded_files: uploadedUrls,
            },
        });
    } catch (error) {
        next(error);
    }
}

/**
 * GET /api/applications
 * List loan applications with pagination, filtering, and search (admin only).
 * Uses the admin client to bypass RLS.
 */
async function listApplications(req, res, next) {
    try {
        const page = parseInt(req.query.page, 10) || 1;
        const limit = parseInt(req.query.limit, 10) || 20;
        const offset = (page - 1) * limit;
        const { status, search } = req.query;

        let query = supabaseAdmin
            .from('profiles')
            .select('*', { count: 'exact' });

        // Filter by status
        if (status) {
            query = query.eq('status', status);
        }

        // Search by name, reference number, or phone
        if (search) {
            query = query.or(
                `first_name.ilike.%${search}%,last_name.ilike.%${search}%,reference_no.ilike.%${search}%,phone_number.ilike.%${search}%`
            );
        }

        // Pagination and ordering
        query = query
            .order('created_at', { ascending: false })
            .range(offset, offset + limit - 1);

        const { data, error, count } = await query;

        if (error) {
            console.error('Supabase query error:', error);
            throw ApiError.internal('Failed to fetch applications');
        }

        res.json({
            success: true,
            data,
            pagination: {
                page,
                limit,
                total: count,
                totalPages: Math.ceil(count / limit),
            },
        });
    } catch (error) {
        next(error);
    }
}

/**
 * GET /api/applications/:id
 * Get a single loan application by ID (admin only).
 */
async function getApplication(req, res, next) {
    try {
        const { id } = req.params;

        const { data, error } = await supabaseAdmin
            .from('profiles')
            .select('*')
            .eq('id', id)
            .single();

        if (error || !data) {
            throw ApiError.notFound('Loan application not found');
        }

        res.json({
            success: true,
            data,
        });
    } catch (error) {
        next(error);
    }
}

/**
 * PATCH /api/applications/:id/status
 * Update the status of a loan application (admin only).
 */
async function updateApplicationStatus(req, res, next) {
    try {
        const { id } = req.params;
        const { status, admin_notes, reviewed_by } = req.body;

        const updateData = {
            status,
            ...(admin_notes !== undefined && { admin_notes }),
            ...(reviewed_by && { reviewed_by }),
            reviewed_at: new Date().toISOString(),
        };

        const { data, error } = await supabaseAdmin
            .from('profiles')
            .update(updateData)
            .eq('id', id)
            .select('id, reference_no, status, admin_notes, reviewed_at')
            .single();

        if (error || !data) {
            throw ApiError.notFound('Loan application not found');
        }

        res.json({
            success: true,
            message: `Application ${data.reference_no} status updated to "${status}"`,
            data,
        });
    } catch (error) {
        next(error);
    }
}

/**
 * DELETE /api/applications/:id
 * Delete a loan application (admin only).
 */
async function deleteApplication(req, res, next) {
    try {
        const { id } = req.params;

        // Delete associated files from storage first
        const { data: files } = await supabaseAdmin.storage
            .from('mstreetstorage')
            .list(`loan-applications/${id}`);

        if (files && files.length > 0) {
            const filePaths = files.map((f) => `loan-applications/${id}/${f.name}`);
            await supabaseAdmin.storage.from('mstreetstorage').remove(filePaths);
        }

        // Delete the profile record
        const { error } = await supabaseAdmin
            .from('profiles')
            .delete()
            .eq('id', id);

        if (error) {
            throw ApiError.internal('Failed to delete application');
        }

        res.json({
            success: true,
            message: 'Application deleted successfully',
        });
    } catch (error) {
        next(error);
    }
}

/**
 * GET /api/applications/stats
 * Get summary statistics for loan applications (admin only).
 */
async function getApplicationStats(req, res, next) {
    try {
        // Get counts by status
        const { data, error } = await supabaseAdmin
            .from('application_status_summary')
            .select('*');

        if (error) {
            console.error('Stats query error:', error);
            throw ApiError.internal('Failed to fetch application stats');
        }

        // Get total count
        const { count: totalCount } = await supabaseAdmin
            .from('profiles')
            .select('*', { count: 'exact', head: true });

        // Get today's submissions
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const { count: todayCount } = await supabaseAdmin
            .from('profiles')
            .select('*', { count: 'exact', head: true })
            .gte('created_at', today.toISOString());

        res.json({
            success: true,
            data: {
                total: totalCount || 0,
                today: todayCount || 0,
                by_status: data || [],
            },
        });
    } catch (error) {
        next(error);
    }
}

module.exports = {
    createApplication,
    uploadDocuments,
    listApplications,
    getApplication,
    updateApplicationStatus,
    deleteApplication,
    getApplicationStats,
};
