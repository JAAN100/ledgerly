import cc from "currency-codes";
import getSymbol from "currency-symbol-map";
import { useState } from "react";
import {
  FlatList,
  Modal,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";
export type CurrencyEntry = {
  code: string;
  name: string;
  symbol: string;
};

export const ALL_CURRENCIES: CurrencyEntry[] = cc
  .codes()
  .map((code) => ({
    code,
    name: cc.code(code)?.currency ?? code,
    symbol: getSymbol(code) ?? code,
  }))
  .filter((c) => c.symbol !== c.code);

export function CurrenyPicker({
  visible,
  selectedCode,
  onSelect,
  onClose,
}: {
  visible: boolean;
  selectedCode: string;
  onSelect: (currency: CurrencyEntry) => void;
  onClose: () => void;
}) {
  const [search, setSearch] = useState("");
  const q = search.trim().toLowerCase();
  const results = ALL_CURRENCIES.filter(
    (c) => c.code.toLowerCase().includes(q) || c.name.toLowerCase().includes(q),
  );

  const close = () => {
    setSearch("");
    onClose();
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={close}
    >
      <SafeAreaProvider>
        <View className="flex-1 bg-brand-body">
          <SafeAreaView style={styles.fill} edges={["top", "bottom"]}>
            <View style={styles.header}>
              <TextInput
                value={search}
                onChangeText={setSearch}
                placeholder="Search currency..."
                placeholderTextColor="#8A8D96"
                autoFocus
                autoCorrect={false}
                style={styles.search}
              />
              <TouchableOpacity onPress={close} style={styles.cancel}>
                <Text style={styles.cancelText}>Cancel</Text>
              </TouchableOpacity>
            </View>

            <FlatList
              style={styles.fill}
              data={results}
              keyExtractor={(c) => c.code}
              keyboardShouldPersistTaps="handled"
              renderItem={({ item }) => (
                <TouchableOpacity
                  style={styles.row}
                  onPress={() => {
                    onSelect(item);
                    close();
                  }}
                >
                  <Text style={styles.rowName} numberOfLines={1}>
                    {item.code} · {item.name}
                  </Text>
                  <Text>
                    {item.symbol}
                    {item.code === selectedCode ? "  ✓" : ""}
                  </Text>
                </TouchableOpacity>
              )}
            />
          </SafeAreaView>
        </View>
      </SafeAreaProvider>
    </Modal>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 8,
  },
  search: {
    flex: 1,
    minWidth: 0,
    height: 44,
    marginRight: 12,
    paddingHorizontal: 16,
    paddingVertical: 0,
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: "#E8E6DF",
    borderRadius: 22,
    fontSize: 14,
    color: "#111", // swap in your brand-bg hex
  },
  cancel: { paddingVertical: 10 },
  cancelText: { fontSize: 14, color: "#8A8D96" },
  row: { flexDirection: "row", paddingHorizontal: 20, paddingVertical: 14 },
  rowName: { flex: 1, marginRight: 12 },
});
