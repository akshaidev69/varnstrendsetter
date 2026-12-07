/*
 * VARNS TREND SETTER - site configuration (the ONE place to set the enquiry recipient)
 *
 * FORM_RECIPIENT: the email address that receives Supplier Enquiry submissions.
 *   - Leave it as "" (empty) and the form validates normally, then shows a friendly
 *     "our online desk goes live shortly" message instead of sending.
 *   - Set it to a real inbox, e.g. "enquiry@varnstrendsetter.com", to go live.
 *     Submissions are delivered by FormSubmit.co (free, supports photo attachments).
 *     The FIRST submission triggers an activation email from FormSubmit to that inbox:
 *     click "Activate Form" once, and every later enquiry arrives with photos attached.
 *     Optional: after activation FormSubmit shows a random alias string; you can paste
 *     that alias here instead of the raw email to hide the address from page source.
 */
window.VTS_CONFIG = {
  FORM_RECIPIENT: "",
  FORM_SUBJECT: "New supplier enquiry - VARNS TREND SETTER website",
  MAX_PHOTOS: 5,
  MAX_PHOTO_MB: 3,
  MAX_TOTAL_MB: 10,
  POPUP_DELAY_MS: 8000
};
