# Field Capture
## Current User flow
1. Staff logs in to the admin portal `GET /api/admin/staff`, [*StaffPage*]
2. Staff clicks on **Start a Field Capture** button at the bottom of the page *className=button-id* or the **Field Capture** button in the sidebar *className=adm-nav*. Both follow `GET /admin/field-capture`, [*FieldCapturePage*]
3. Staff can either record a new video file [*RecorderControls*], or upload one [*UploadPicker*]. 
    - If recorded: **TBD**
    - If uploaded:
        - User has the option to check if the footage is their own *className=checkline muted*
4. When staff is satisfied with the video, they click **Use this video** (*className=adm-btn primary*) `POST /api/submissions/upload`, [*SubmissionDetailPage*]. The video metadata gets saved to the 'uploads' table, and the video itself saved locally at `/backend/uploads`
    - `the automated background transcription should begin here`
5. Staff then is presented with forms to provide attribution to the interviewee (TODO: allow for the addition of more interviewees), place locations on the map [*MapView*,] and select era(s). Staff can add additional locations that weren't pre-populated. 
    - TODO: allow for map variants to be toggled when placing locations
    - `Locations pulled from the transcript should be surfaced here`
6. Once complete, staff clicks **Publish to the map**

## Data Flow
Journey of the Submission once published

1. Upon clicking **Publish to the Map**, `publish()` is called, which attempts to use `api.fieldCapture()` to make a [*SubmissionCreated*] call to `/api/admin/field-capture`, [*FieldCapturePage*] which saves the Submission data to the 'submissions' table. 
    - upload_id : number
    - contributor_name : string 
    - contributor_detail : string
    - prompt_id : number
    - places : DetectedPlace[]
    - eras : EraKey[]
    - associations : Association[]
2. Upon a successful upload, Staff is then redirected to `GET /api/admin/published`, [*PublishedPage*]]
    - ``

3. The Submission is added to the database | 'submissions' table
4. Associations are linked, and those relationships are then stored before the database is committed | 'submissions' table
5. A successful addition returns the status of the operation via `SubmissionCreated()`
## Models Used
- AuditEntry
- Location
- Prompt
- Staff
- Story
- Submission
- Upload

## Database
`db.py`

1. Validate SQLITE status, create the database engine accordingy; afterwards a Session is instantiated. via `sessionmaker`


