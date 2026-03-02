# Next Steps: Update Buyer Dashboard

## Current Status
✅ Backend ready for order confirmation with auto-shipment creation
✅ Validation schema fixed
✅ Driver assignment working
⚠️ Need to collect delivery address from buyer

## Required Changes to BuyerDashboard

### Add Delivery Address Fields to Order Form

The order creation form needs these additional fields:

```typescript
// Add to state
const [deliveryAddress, setDeliveryAddress] = useState('');
const [deliveryLatitude, setDeliveryLatitude] = useState<number>(0);
const [deliveryLongitude, setDeliveryLongitude] = useState<number>(0);
const [deliveryInstructions, setDeliveryInstructions] = useState('');
const [paymentMode, setPaymentMode] = useState<'cod' | 'online'>('cod');
```

### Update Order Creation API Call

```typescript
const response = await api.post('/orders', {
  sellerId: selectedProduct.seller_id,
  items: [{
    productId: selectedProduct.product_id,
    quantity: quantity,
    pricePerUnit: selectedProduct.price
  }],
  // NEW FIELDS
  deliveryAddress: deliveryAddress,
  deliveryLatitude: deliveryLatitude,
  deliveryLongitude: deliveryLongitude,
  deliveryInstructions: deliveryInstructions,
  paymentMode: paymentMode
});
```

### UI Form Fields to Add

```tsx
{/* Delivery Address Section */}
<div className="space-y-4 mt-6 pt-6 border-t border-gray-200">
  <h3 className="text-lg font-semibold text-gray-900">Delivery Details</h3>
  
  {/* Address */}
  <div>
    <label className="block text-sm font-medium text-gray-700 mb-2">
      Delivery Address *
    </label>
    <textarea
      value={deliveryAddress}
      onChange={(e) => setDeliveryAddress(e.target.value)}
      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
      rows={3}
      placeholder="Enter complete delivery address"
      required
    />
  </div>

  {/* Coordinates (Optional - can be auto-filled with geocoding) */}
  <div className="grid grid-cols-2 gap-4">
    <div>
      <label className="block text-sm font-medium text-gray-700 mb-2">
        Latitude (Optional)
      </label>
      <input
        type="number"
        step="0.000001"
        value={deliveryLatitude}
        onChange={(e) => setDeliveryLatitude(parseFloat(e.target.value) || 0)}
        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
        placeholder="0.000000"
      />
    </div>
    <div>
      <label className="block text-sm font-medium text-gray-700 mb-2">
        Longitude (Optional)
      </label>
      <input
        type="number"
        step="0.000001"
        value={deliveryLongitude}
        onChange={(e) => setDeliveryLongitude(parseFloat(e.target.value) || 0)}
        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
        placeholder="0.000000"
      />
    </div>
  </div>

  {/* Delivery Instructions */}
  <div>
    <label className="block text-sm font-medium text-gray-700 mb-2">
      Delivery Instructions (Optional)
    </label>
    <textarea
      value={deliveryInstructions}
      onChange={(e) => setDeliveryInstructions(e.target.value)}
      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
      rows={2}
      placeholder="Any special instructions for delivery"
    />
  </div>

  {/* Payment Mode */}
  <div>
    <label className="block text-sm font-medium text-gray-700 mb-2">
      Payment Mode *
    </label>
    <div className="flex gap-4">
      <label className="flex items-center">
        <input
          type="radio"
          value="cod"
          checked={paymentMode === 'cod'}
          onChange={(e) => setPaymentMode(e.target.value as 'cod' | 'online')}
          className="mr-2"
        />
        Cash on Delivery
      </label>
      <label className="flex items-center">
        <input
          type="radio"
          value="online"
          checked={paymentMode === 'online'}
          onChange={(e) => setPaymentMode(e.target.value as 'cod' | 'online')}
          className="mr-2"
        />
        Online Payment
      </label>
    </div>
  </div>
</div>
```

### Update Backend Order Creation

The backend `orders.controller.ts` needs to accept these fields:

```typescript
createOrder = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { 
      sellerId, 
      items,
      deliveryAddress,
      deliveryLatitude,
      deliveryLongitude,
      deliveryInstructions,
      paymentMode
    } = req.body;
    
    const buyerId = req.user!.userId;

    // Transform items
    const transformedItems = items.map((item: any) => ({
      product_id: item.productId,
      quantity: item.quantity,
      price_per_unit: item.pricePerUnit
    }));

    // Pass delivery details to service
    const order = await this.orderService.createOrder(
      buyerId, 
      sellerId, 
      transformedItems,
      {
        deliveryAddress,
        deliveryLatitude,
        deliveryLongitude,
        deliveryInstructions,
        paymentMode
      }
    );

    res.status(201).json({
      success: true,
      data: order,
    });
  } catch (error) {
    next(error);
  }
};
```

## Optional Enhancement: Google Maps Integration

For better UX, you can add Google Maps autocomplete for address:

1. Add Google Maps API key to `.env`
2. Use Google Places Autocomplete for address input
3. Auto-fill latitude/longitude from selected place
4. Show map preview of delivery location

## Testing After Changes

1. Restart backend: `npm start`
2. Rebuild frontend: `npm run build` (in frontend folder)
3. Test flow:
   - Login as buyer
   - Select product
   - Fill delivery address
   - Place order
   - Login as seller
   - Confirm order
   - Check that shipment is created with delivery address

## Files to Modify
- `frontend/src/pages/BuyerDashboard.tsx` - Add delivery fields
- `src/modules/orders/orders.controller.ts` - Accept delivery fields
- `src/modules/orders/orders.service.ts` - Pass delivery fields to repository
- `src/modules/orders/orders.repository.ts` - Save delivery fields to database
