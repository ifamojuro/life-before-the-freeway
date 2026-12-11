# Field Capture
## Current User flow
1. Staff logs in to the admin portal `GET /api/admin/staff`
2. Staff clicks on **Start a Field Capture** button at the bottom of the page *button-id* or the **Field Capture** button in the sidebar *className=adm-nav*. Both follow `GET /admin/field-capture`
3. Staff can either record a new video file [*RecorderControls*], or upload one [*UploadPicker*]. 
    - If recorded: **TBD**
    - If uploaded:
        - User has the option to check if the footage is their own *className=checkline muted*
4. When staff is satisfied with the video, they click **Use this video** (*className=adm-btn primary*) `POST /api/submissions/upload`
5. Staff then is presented with forms to provide attribution to the interviewee (TODO: allow for the addition of more interviewees), place locations on the map [*MapView*,] and select era(s). Staff can add additional locations that weren't pre-populated. 
    - TODO: allow for map variants to be toggled when placing locations
    - Locations pulled from the transcript should be surfaced here
6. Once complete, staff clicks **Publish to the map**
