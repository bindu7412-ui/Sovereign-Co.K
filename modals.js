import React, { useState, useEffect } from 'react';
import {
  StyleSheet, Text, View, Image, TouchableOpacity,
  Modal, ScrollView, SafeAreaView
} from 'react-native';

export function ProductModal({ product, onClose, liked, onToggleWish, onAddBag, onBuyNow, busy }) {
  const [variant, setVariant] = useState(null);
  const [qty, setQty] = useState(1);

  useEffect(() => {
    if (product) {
      setVariant(product.variants?.edges?.[0]?.node || null);
      setQty(1);
    }
  }, [product]);

  if (!product) return null;
  const imgs = (product.images?.edges?.length
    ? product.images.edges.map((e) => e.node.url)
    : [product.featuredImage?.url]
  ).filter(Boolean);

  return (
    <Modal visible={!!product} animationType="slide">
      <SafeAreaView style={m.page}>
        <View style={m.top}>
          <TouchableOpacity onPress={onClose}><Text style={m.gold}>← BACK</Text></TouchableOpacity>
          <TouchableOpacity onPress={() => onToggleWish(product.id)}>
            <Text style={m.gold}>{liked ? '♥ SAVED' : '♡ SAVE'}</Text>
          </TouchableOpacity>
        </View>
        <ScrollView style={m.pad}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            {imgs.map((uri, idx) => (
              <Image key={idx} source={{ uri }} style={m.bigImg} />
            ))}
          </ScrollView>
          <Text style={m.title}>{product.title}</Text>
          <Text style={m.price}>{variant ? `${variant.price.currencyCode} ${variant.price.amount}` : ''}</Text>
          <Text style={m.stock}>{variant?.availableForSale ? '● In Stock' : '● Out of Stock'}</Text>

          {product.variants?.edges?.length > 1 && (
            <View style={m.varRow}>
              {product.variants.edges.map(({ node }) => (
                <TouchableOpacity
                  key={node.id}
                  style={[m.chip, variant?.id === node.id && m.chipActive]}
                  onPress={() => setVariant(node)}
                >
                  <Text style={[m.chipText, variant?.id === node.id && { color: '#000', fontWeight: '800' }]}>
                    {node.title}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          )}

          <View style={m.qtyRow}>
            <Text style={m.white}>Quantity:</Text>
            <TouchableOpacity style={m.qtyBtn} onPress={() => setQty(Math.max(1, qty - 1))}><Text style={m.gold}>-</Text></TouchableOpacity>
            <Text style={m.qtyVal}>{qty}</Text>
            <TouchableOpacity style={m.qtyBtn} onPress={() => setQty(qty + 1)}><Text style={m.gold}>+</Text></TouchableOpacity>
          </View>

          <Text style={m.desc}>{product.description || 'Crafted with luxury by Sovereign & Co.'}</Text>

          <View style={m.ctaRow}>
            <TouchableOpacity style={m.outlineBtn} onPress={() => onAddBag(product, variant, qty, true)}>
              <Text style={m.gold}>ADD TO BAG</Text>
            </TouchableOpacity>
            <TouchableOpacity style={m.goldBtn} onPress={() => onBuyNow(variant, qty)} disabled={busy}>
              <Text style={m.darkText}>{busy ? 'WAIT...' : 'BUY NOW'}</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </SafeAreaView>
    </Modal>
  );
}

const m = StyleSheet.create({
  page: { flex: 1, backgroundColor: '#0A0A0A' },
  top: { flexDirection: 'row', justifyContent: 'space-between', padding: 16, borderBottomWidth: 1, borderColor: '#222' },
  pad: { padding: 16 },
  bigImg: { width: 310, height: 290, borderRadius: 8, marginRight: 10, marginBottom: 14 },
  title: { color: '#FFF', fontSize: 20, fontWeight: '700' },
  price: { color: '#D4AF37', fontSize: 18, fontWeight: '800', marginVertical: 6 },
  stock: { color: '#4ADE80', fontSize: 12, fontWeight: '600', marginBottom: 8 },
  varRow: { flexDirection: 'row', flexWrap: 'wrap', marginVertical: 8 },
  chip: { borderWidth: 1, borderColor: '#444', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 4, marginRight: 8, marginBottom: 8 },
  chipActive: { backgroundColor: '#D4AF37', borderColor: '#D4AF37' },
  chipText: { color: '#FFF', fontSize: 12 },
  qtyRow: { flexDirection: 'row', alignItems: 'center', marginVertical: 10 },
  qtyBtn: { backgroundColor: '#222', width: 30, height: 30, justifyContent: 'center', alignItems: 'center', borderRadius: 4, marginLeft: 12 },
  qtyVal: { color: '#FFF', marginLeft: 12, fontWeight: '700', fontSize: 15 },
  desc: { color: '#BBB', marginVertical: 12, lineHeight: 20 },
  ctaRow: { flexDirection: 'row', marginTop: 10, marginBottom: 40 },
  outlineBtn: { flex: 1, borderWidth: 1, borderColor: '#D4AF37', padding: 14, borderRadius: 6, alignItems: 'center', marginRight: 8 },
  goldBtn: { flex: 1, backgroundColor: '#D4AF37', padding: 14, borderRadius: 6, alignItems: 'center' },
  gold: { color: '#D4AF37', fontWeight: '700' },
  white: { color: '#FFF', fontSize: 14 },
  darkText: { color: '#000', fontWeight: '800' },
});