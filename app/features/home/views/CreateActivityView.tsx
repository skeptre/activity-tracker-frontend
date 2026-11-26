import React, { useState } from 'react';
import { View, StyleSheet, Pressable } from 'react-native';
import { observer } from 'mobx-react-lite';
import { MaterialCommunityIcons, Feather } from '@expo/vector-icons';
import { homeViewModel } from '../viewModels/HomeViewModel';
import { Activity } from '../models/Activity';
import FormInput from '../../../components/form/FormInput';
import Button from '../../../components/Button';
import { Screen, Display, Label, Body, hexA } from '../../../components/ui/primitives';
import { CATEGORY_ICON, INTENSITY } from './ActivityTrackerView';
import theme from '../../../constants/theme';

const c = theme.colors;
const CATEGORIES = Object.keys(CATEGORY_ICON);

const CreateActivityView = observer(({ navigation }: any) => {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('Run');
  const [priority, setPriority] = useState<Activity['priority']>('medium');
  const [error, setError] = useState<string | undefined>();

  const handleCreate = async () => {
    if (!title.trim()) {
      setError('Give your workout a name');
      return;
    }
    await homeViewModel.createActivity({
      title: title.trim(),
      description: description.trim(),
      category,
      priority,
      startTime: new Date(),
      status: 'pending',
    });
    navigation.goBack();
  };

  return (
    <Screen>
      <View style={styles.header}>
        <Display size={26}>New workout</Display>
        <Pressable onPress={() => navigation.goBack()} style={styles.close} accessibilityLabel="Close">
          <Feather name="x" size={20} color={c.text} />
        </Pressable>
      </View>

      <FormInput
        label="Name"
        placeholder="e.g. Evening 5k"
        value={title}
        onChangeText={(t) => {
          setTitle(t);
          setError(undefined);
        }}
        error={error}
      />

      <Label style={styles.label}>Type</Label>
      <View style={styles.wrap}>
        {CATEGORIES.map((cat) => {
          const on = cat === category;
          return (
            <Pressable
              key={cat}
              onPress={() => setCategory(cat)}
              style={[styles.option, on && { borderColor: c.primary, backgroundColor: hexA(c.primary, 0.1) }]}
            >
              <MaterialCommunityIcons name={CATEGORY_ICON[cat]} size={18} color={on ? c.primary : c.textSecondary} />
              <Body size={14} weight="semibold" color={on ? c.primary : c.textSecondary}>
                {cat}
              </Body>
            </Pressable>
          );
        })}
      </View>

      <Label style={styles.label}>Intensity</Label>
      <View style={styles.wrap}>
        {(['low', 'medium', 'high'] as const).map((p) => {
          const it = INTENSITY[p];
          const on = p === priority;
          return (
            <Pressable
              key={p}
              onPress={() => setPriority(p)}
              style={[styles.option, { flex: 1, justifyContent: 'center' }, on && { borderColor: it.color, backgroundColor: hexA(it.color, 0.12) }]}
            >
              <Body size={14} weight="semibold" color={on ? it.color : c.textSecondary}>
                {it.label}
              </Body>
            </Pressable>
          );
        })}
      </View>

      <FormInput
        label="Notes"
        placeholder="Distance, sets, route…"
        value={description}
        onChangeText={setDescription}
        multiline
        style={{ paddingTop: 16 }}
        containerStyle={{ marginTop: 18 }}
      />

      <Button
        title={homeViewModel.isLoading ? 'Saving…' : 'Add to plan'}
        onPress={handleCreate}
        disabled={homeViewModel.isLoading}
        fullWidth
        size="large"
        style={{ marginTop: 12 }}
      />
    </Screen>
  );
});

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24 },
  close: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.06)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  label: { marginTop: 8, marginBottom: 10 },
  wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 14,
    height: 44,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: c.border,
    backgroundColor: c.backgroundLight,
  },
});

export default CreateActivityView;
