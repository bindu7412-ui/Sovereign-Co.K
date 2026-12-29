import React, { useEffect, useState } from 'react';
import {
  Text, View, FlatList, Image, TouchableOpacity,
  ScrollView, Linking, ActivityIndicator, SafeAreaView, TextInput
} from 'react-native';
import { fetchStoreData, createCheckoutUrl } from './shopify';
import { ProductModal } from './modals';
import { s } from './styles';

export default function App() {
  const [tab, setTab] = useState('home');
  const [products, setProducts] = useState([]);
  const [collections, setCollections] = useState([]);
  const [activeCat, setActiveCat] = useState('ALL');
  const [sortBy, setSortBy] = useState('default');
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState(null);
  const [cart, setCart] = useState([]);
  const [wishlist, setWishlist] = useState([]);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    (async () => {
      setLoading(true);
      const data = await fetchStoreData();
      setProducts(data.products);
      setCollections(data.collections);
      setLoading(false);
    })();
  }, []);

  const toggleWish = (id) => {
    setWishlist((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const addToBag = (prod, varNode, count = 1, goBag = false) => {
    if (!prod || !varNode) return;
    setCart((prev) => {
      const found = prev.find((i) => i.variantId === varNode.id);
      if (found) return prev.map((i) => (i.variantId === varNode.id ? { ...i, quantity: i.quantity + count } : i));
      return [...prev, {
        variantId: varNode.id, title: prod.title, variantTitle: varNode.title,
        price: parseFloat(varNode.price.amount), currency: varNode.price.currencyCode,
        image: prod.featuredImage?.url, quantity: count
      }];
    });
    setSelected(null);
    if (goBag) setTab('bag');
  };

  const buyNow = async (varNode, count) => {
    if (!varNode) return;
    setBusy(true);
    const url = await createCheckoutUrl([{ variantId: varNode.id, quantity: count }]);
    setBusy(false);
    if (url) Linking.openURL(url);
  };

  const checkoutBag = async () => {
    if (!cart.length) return;
    setBusy(true);
    const url = await createCheckoutUrl(cart);
    setBusy(false);
    if (url) Linking.openURL(url);
  };

  const updateCartQty = (variantId, delta) => {
    setCart((prev) =>
      prev.map((i) => (i.variantId === variantId ? { ...i, quantity: i.quantity + delta } : i)).filter((i) => i.quantity > 0)
    );
  };

  const getFiltered = () => {
    let list = [...products];
    if (activeCat !== 'ALL') {
      const col = collections.find((c) => c.id === activeCat);
      if (col) list = list.filter((p) => col.productIds.includes(p.id));
    }
    if (search.trim()) list = list.filter((p) => p.title.toLowerCase().includes(search.toLowerCase()));
    if (sortBy === 'low') list.sort((a, b) => parseFloat(a.variants?.edges?.[0]?.node?.price?.amount || 0) - parseFloat(b.variants?.edges?.[0]?.node?.price?.amount || 0));
    if (sortBy === 'high') list.sort((a, b) => parseFloat(b.variants?.edges?.[0]?.node?.price?.amount || 0) - parseFloat(a.variants?.edges?.[0]?.node?.price?.amount || 0));
    return list;
  };

  const bagCount = cart.reduce((sum, i) => sum + i.quantity, 0);
  const bagTotal = cart.reduce((sum, i) => sum + i.price * i.quantity, 0);
  const currency = cart[0]?.currency || 'INR';

  const renderCard = ({ item }) => {
    const v = item.variants?.edges?.[0]?.node;
    const liked = wishlist.includes(item.id);
    return (
      <TouchableOpacity style={s.card} onPress={() => setSelected(item)}>
        <TouchableOpacity style={s.wishBtn} onPress={() => toggleWish(item.id)}>
          <Text style={{ color: liked ? '#D4AF37' : '#888', fontSize: 16 }}>{liked ? '♥' : '♡'}</Text>
        </TouchableOpacity>
        {item.featuredImage?.url && <Image source={{ uri: item.featuredImage.url }} style={s.img} />}
        <Text style={s.title} numberOfLines={2}>{item.title}</Text>
        <Text style={s.price}>{v ? `${v.price.currencyCode} ${v.price.amount}` : ''}</Text>
        <TouchableOpacity style={s.quickAdd} onPress={() => addToBag(item, v, 1, false)}>
          <Text style={s.quickText}>+ ADD TO BAG</Text>
        </TouchableOpacity>
      </TouchableOpacity>
    );
  };

  return (
    <SafeAreaView style={s.page}>
      <View style={s.topBar}>
        <Text style={s.brand}>SOVEREIGN & CO.</Text>
        <View style={s.searchRow}>
          <TextInput style={s.search} placeholder="Search Sovereign & Co..." placeholderTextColor="#777" value={search} onChangeText={(t) => { setSearch(t); setTab('home'); }} />
          <TouchableOpacity style={s.sortBtn} onPress={() => setSortBy(sortBy === 'default' ? 'low' : sortBy === 'low' ? 'high' : 'default')}>
            <Text style={s.sortText}>{sortBy === 'default' ? 'SORT' : sortBy === 'low' ? '₹ LOW' : '₹ HIGH'}</Text>
          </TouchableOpacity>
        </View>
      </View>

      {tab === 'home' && (loading ? <ActivityIndicator size="large" color="#D4AF37" style={{ marginTop: 40 }} /> : (
        <FlatList
          data={getFiltered()}
          keyExtractor={(item) => item.id}
          numColumns={2}
          ListHeaderComponent={
            <View>
              <View style={s.banner}>
                <Text style={s.bannerTag}>EXCLUSIVE COLLECTION</Text>
                <Text style={s.bannerTitle}>Elevate Your Everyday Luxury</Text>
                <Text style={s.bannerSub}>Curated Lifestyle & Essentials</Text>
              </View>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ paddingHorizontal: 12, marginBottom: 8 }}>
                <TouchableOpacity style={[s.pill, activeCat === 'ALL' && s.pillActive]} onPress={() => setActiveCat('ALL')}>
                  <Text style={[s.pillText, activeCat === 'ALL' && s.pillTextActive]}>All</Text>
                </TouchableOpacity>
                {collections.map((c) => (
                  <TouchableOpacity key={c.id} style={[s.pill, activeCat === c.id && s.pillActive]} onPress={() => setActiveCat(c.id)}>
                    <Text style={[s.pillText, activeCat === c.id && s.pillTextActive]}>{c.title}</Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>
            </View>
          }
          renderItem={renderCard}
        />
      ))}

      {tab === 'categories' && (
        <ScrollView style={s.pad}>
          <Text style={s.secTitle}>Shop by Category</Text>
          <TouchableOpacity style={s.catCard} onPress={() => { setActiveCat('ALL'); setTab('home'); }}>
            <Text style={s.white}>All Products ({products.length})</Text><Text style={s.gold}>→</Text>
          </TouchableOpacity>
          {collections.map((c) => (
            <TouchableOpacity key={c.id} style={s.catCard} onPress={() => { setActiveCat(c.id); setTab('home'); }}>
              <Text style={s.white}>{c.title}</Text><Text style={s.gold}>→</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      )}

      {tab === 'wishlist' && (
        <FlatList
          data={products.filter((p) => wishlist.includes(p.id))}
          keyExtractor={(item) => item.id}
          numColumns={2}
          ListEmptyComponent={<View style={s.center}><Text style={s.white}>Your wishlist is empty</Text><Text style={s.muted}>Tap ♡ on any item to save it.</Text></View>}
          renderItem={renderCard}
        />
      )}

      {tab === 'bag' && (
        <View style={{ flex: 1 }}>
          <ScrollView style={s.pad}>
            <Text style={s.secTitle}>Shopping Bag ({bagCount})</Text>
            {cart.length === 0 ? <Text style={s.muted}>Your bag is empty.</Text> : cart.map((item) => (
              <View key={item.variantId} style={s.bagCard}>
                {item.image && <Image source={{ uri: item.image }} style={s.bagImg} />}
                <View style={{ flex: 1, marginLeft: 12 }}>
                  <Text style={s.white} numberOfLines={1}>{item.title}</Text>
                  <Text style={s.price}>{item.currency} {(item.price * item.quantity).toFixed(2)}</Text>
                  <View style={s.qtyRow}>
                    <TouchableOpacity style={s.qtyBtn} onPress={() => updateCartQty(item.variantId, -1)}><Text style={s.gold}>-</Text></TouchableOpacity>
                    <Text style={s.qtyVal}>{item.quantity}</Text>
                    <TouchableOpacity style={s.qtyBtn} onPress={() => updateCartQty(item.variantId, 1)}><Text style={s.gold}>+</Text></TouchableOpacity>
                  </View>
                </View>
              </View>
            ))}
          </ScrollView>
          {cart.length > 0 && (
            <View style={s.checkoutBox}>
              <View style={s.rowBetween}><Text style={s.white}>Total ({bagCount} items)</Text><Text style={s.price}>{currency} {bagTotal.toFixed(2)}</Text></View>
              <TouchableOpacity style={s.goldBtn} onPress={checkoutBag} disabled={busy}>
                <Text style={s.darkText}>{busy ? 'OPENING CHECKOUT...' : 'PLACE ORDER'}</Text>
              </TouchableOpacity>
            </View>
          )}
        </View>
      )}

      <View style={s.navBar}>
        {[
          { key: 'home', label: 'Home' },
          { key: 'categories', label: 'Categories' },
          { key: 'wishlist', label: `Wishlist (${wishlist.length})` },
          { key: 'bag', label: `Bag (${bagCount})` },
        ].map((t) => (
          <TouchableOpacity key={t.key} style={s.navItem} onPress={() => setTab(t.key)}>
            <Text style={[s.navText, tab === t.key && s.navActive]}>{t.label}</Text>
          </TouchableOpacity>
        ))}
      </View>

      <ProductModal
        product={selected}
        onClose={() => setSelected(null)}
        liked={selected && wishlist.includes(selected.id)}
        onToggleWish={toggleWish}
        onAddBag={addToBag}
        onBuyNow={buyNow}
        busy={busy}
      />
    </SafeAreaView>
  );
  }

