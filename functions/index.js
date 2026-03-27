const functions = require("firebase-functions");
const admin = require("firebase-admin");
const { Paynow } = require("paynow");

admin.initializeApp();

// Initialize Paynow with your Integration ID and Integration Key
const paynow = new Paynow(
  "YOUR_PAYNOW_INTEGRATION_ID", 
  "YOUR_PAYNOW_INTEGRATION_KEY"
);

exports.createPaynowPayment = functions.https.onCall(async (data, context) => {
  const { orderId, email, items, total } = data;

  // 1. Return URL: Where the user goes AFTER paying (your success page)
  // Make sure this matches your local or live hosted URL
  paynow.returnUrl = `http://localhost:5173/checkout-success?order=${orderId}`; 
  
  // 2. Result URL: Where Paynow sends the background confirmation (Webhook)
  paynow.resultUrl = "https://us-central1-YOUR_PROJECT_ID.cloudfunctions.net/paynowWebhook";

  // 3. Create the payment object
  const payment = paynow.createPayment(orderId, email);

  // 4. Add the cart items to the payment
  items.forEach(item => {
    // Paynow requires item name and total price for that specific item line
    payment.add(item.name, item.price * item.quantity);
  });

  try {
    // 5. Send the request to Paynow
    const response = await paynow.send(payment);
    
    if (response.success) {
      // 6. Return the secure payment link back to your React app
      return { 
        success: true, 
        redirectUrl: response.redirectUrl, 
        pollUrl: response.pollUrl 
      };
    } else {
      throw new functions.https.HttpsError("internal", response.error || "Paynow request failed");
    }
  } catch (error) {
    throw new functions.https.HttpsError("internal", error.message);
  }
});