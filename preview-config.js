/* ============================================================
   FIZIK PREVIEW CONFIG — the one switch for this sample build.

   bookingLive: false  -> SAMPLE. Nothing leaves the browser: no booking
                          request to the backend, no WhatsApp draft, no
                          analytics ping. Forms show a local notice instead.
   bookingLive: true   -> REAL BUILD. The forms post to the live booking
                          function and the WhatsApp handoff works exactly
                          as it does in production.

   To make a real client version, flip this single value to true and
   remove the noindex robots meta from the pages (see README-FIXES.md).
   Nothing else needs to change.
   ============================================================ */
window.FIZIK_PREVIEW_CONFIG = {
  bookingLive: false
};
