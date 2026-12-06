import React, { useState, useCallback } from 'react'; // CAMBIO: Hooks
import { View, Text, ScrollView, Pressable, TextInput, Alert } from 'react-native'; // CAMBIO: Controles
import { Pantalla, EncabezadoAdmin, Panel, Buscador, Chip, Tarjeta, FilaEditar, Campo, ImagenPH, Boton, C, T } from '../components';
import { useLocalSearchParams, useFocusEffect } from 'expo-router'; // CAMBIO: Parámetro q y foco
import {
    listarCategoriasAdmin,
    crearCategoriaAdmin,
    actualizarCategoriaAdmin,
    eliminarCategoriaAdmin,
} from '../repositories/adminRepository'; // CAMBIO: CRUD SQLite

export default function GestionarCategoria() {
    const { q } = useLocalSearchParams();

    const [busqueda, setBusqueda] = useState(q ? String(q) : '');
    const [categorias, setCategorias] = useState([]);
    const [seleccionada, setSeleccionada] = useState(null);

    // CAMBIO: Edición de categoría seleccionada
    const [editandoNombre, setEditandoNombre] = useState(false);
    const [nombreEdit, setNombreEdit] = useState('');
    const [editandoDesc, setEditandoDesc] = useState(false);
    const [descEdit, setDescEdit] = useState('');

    // CAMBIO: Formulario para nueva categoría
    const [nuevoNombre, setNuevoNombre] = useState('');
    const [nuevaDesc, setNuevaDesc] = useState('');

    const cargarCategorias = useCallback(async (texto = busqueda) => {
        const lista = await listarCategoriasAdmin(texto);
        setCategorias(lista);
        setSeleccionada((prev) => {
            if (lista.length === 0) return null;
            const encontrada = prev && lista.find((c) => c.id_categoria === prev.id_categoria);
            return encontrada || lista[0];
        });
    }, [busqueda]);

    useFocusEffect(
        useCallback(() => {
            cargarCategorias(busqueda).catch((err) => console.error('Error en GestionarCategoria:', err));
        }, [cargarCategorias, busqueda])
    );

    async function guardarEdicion() {
        if (!seleccionada) return;
        const nom = editandoNombre ? nombreEdit : seleccionada.nombre_categoria;
        const des = editandoDesc ? descEdit : (seleccionada.descripcion || '');

        if (!nom.trim()) {
            Alert.alert('Campo requerido', 'El nombre de la categoría no puede estar vacío.');
            return;
        }

        try {
            await actualizarCategoriaAdmin({
                idCategoria: seleccionada.id_categoria,
                nombreCategoria: nom,
                descripcion: des,
            });
            setEditandoNombre(false);
            setEditandoDesc(false);
            await cargarCategorias(busqueda);
            Alert.alert('Categoría actualizada', 'Cambios guardados.');
        } catch (error) {
            Alert.alert('Error', String(error?.message || error));
        }
    }

    async function manejarEliminar() {
        if (!seleccionada) return;
        const resultado = await eliminarCategoriaAdmin(seleccionada.id_categoria);
        await cargarCategorias(busqueda);
        Alert.alert(
            resultado === 'ELIMINADA' ? 'Categoría eliminada' : 'Categoría desactivada',
            resultado === 'ELIMINADA'
                ? 'Se eliminó la categoría correctamente.'
                : 'Tenía cursos asociados, por lo que se marcó como inactiva.'
        );
    }

    async function manejarAgregar() {
        if (!nuevoNombre.trim()) {
            Alert.alert('Campo requerido', 'Escribe el nombre de la nueva categoría.');
            return;
        }

        try {
            await crearCategoriaAdmin({
                nombreCategoria: nuevoNombre,
                descripcion: nuevaDesc || `Cursos de ${nuevoNombre.trim()}`,
            });
            setNuevoNombre('');
            setNuevaDesc('');
            await cargarCategorias(busqueda);
            Alert.alert('Categoría agregada', 'La categoría ya está disponible.');
        } catch (error) {
            const msg = String(error?.message || error);
            if (msg.includes('UNIQUE')) {
                Alert.alert('Duplicada', 'Ya existe una categoría con ese nombre.');
            } else {
                Alert.alert('Error', msg);
            }
        }
    }

    return (
        <Pantalla>
            <EncabezadoAdmin titulo={'Gestionar\nCategoría'} />

            <Panel>
                <ScrollView showsVerticalScrollIndicator={false}>

                    <Buscador
                        titulo="Buscar por nombre de la categoría"
                        value={busqueda}
                        onChangeText={setBusqueda}
                        onBuscar={() => cargarCategorias(busqueda)}
                    />

                    <Chip
                        texto={`Coincidencias (${categorias.length})`}
                        style={{ marginBottom: 10 }}
                    />

                    <ScrollView horizontal style={{ marginBottom: 12 }}>
                        {categorias.map((cat) => {
                            const activa = seleccionada?.id_categoria === cat.id_categoria;

                            return (
                                <Pressable
                                    key={cat.id_categoria}
                                    onPress={() => {
                                        setSeleccionada(cat);
                                        setEditandoNombre(false);
                                        setEditandoDesc(false);
                                    }}
                                    style={{
                                        width: 110,
                                        height: 80,
                                        backgroundColor: activa ? C.verde : C.oscuro,
                                        borderWidth: 2,
                                        borderColor: activa ? C.negro : 'transparent',
                                        borderRadius: 14,
                                        padding: 10,
                                        justifyContent: 'flex-end',
                                        marginRight: 10
                                    }}
                                >
                                    <Text style={{
                                        color: C.claro,
                                        fontSize: 11,
                                        fontWeight: 'bold'
                                    }}>
                                        {cat.nombre_categoria}
                                    </Text>
                                </Pressable>
                            );
                        })}
                    </ScrollView>

                    {seleccionada && (
                        <Tarjeta>
                            <Text style={[T.titulo, { marginBottom: 10 }]}>
                                {`Categoría seleccionada (${seleccionada.estado})`}
                            </Text>

                            <FilaEditar
                                etiqueta={seleccionada.nombre_categoria}
                                onPressEditar={() => {
                                    if (editandoNombre) {
                                        guardarEdicion();
                                    } else {
                                        setNombreEdit(seleccionada.nombre_categoria);
                                        setEditandoNombre(true);
                                    }
                                }}
                            >
                                {editandoNombre ? (
                                    <TextInput
                                        value={nombreEdit}
                                        onChangeText={setNombreEdit}
                                        style={{ backgroundColor: C.claro, borderRadius: 12, paddingHorizontal: 10, height: 34 }}
                                    />
                                ) : null}
                            </FilaEditar>

                            <FilaEditar
                                etiqueta={seleccionada.descripcion || 'Sin descripción'}
                                onPressEditar={() => {
                                    if (editandoDesc) {
                                        guardarEdicion();
                                    } else {
                                        setDescEdit(seleccionada.descripcion || '');
                                        setEditandoDesc(true);
                                    }
                                }}
                            >
                                {editandoDesc ? (
                                    <TextInput
                                        value={descEdit}
                                        onChangeText={setDescEdit}
                                        style={{ backgroundColor: C.claro, borderRadius: 12, paddingHorizontal: 10, height: 34 }}
                                    />
                                ) : null}
                            </FilaEditar>

                            <FilaEditar>
                                <ImagenPH
                                    ancho={160}
                                    alto={30}
                                    style={{ marginTop: 0 }}
                                />
                            </FilaEditar>

                            <Boton
                                texto="Eliminar categoría"
                                tipo="rechazar"
                                onPress={manejarEliminar}
                                style={{
                                    alignSelf: 'center',
                                    paddingHorizontal: 30,
                                    marginTop: 4
                                }}
                            />
                        </Tarjeta>
                    )}

                    <Tarjeta>
                        <Text style={[T.titulo, { marginBottom: 10 }]}>
                            Agregar categoría
                        </Text>

                        <Campo
                            etiqueta="Nombre de la categoría"
                            value={nuevoNombre}
                            onChangeText={setNuevoNombre}
                            placeholder="Ej. Diseño UX"
                        />
                        <Campo
                            etiqueta="Descripción"
                            multilinea
                            value={nuevaDesc}
                            onChangeText={setNuevaDesc}
                            placeholder="Describe los cursos de esta categoría"
                        />

                        <Text style={[T.bold, { marginBottom: 6 }]}>
                            Imagen de la categoría
                        </Text>
                        <ImagenPH
                            ancho={160}
                            alto={30}
                            style={{ marginTop: 0, marginBottom: 14 }}
                        />

                        <Boton
                            texto="Agregar categoría"
                            tipo="aceptar"
                            onPress={manejarAgregar}
                            style={{
                                alignSelf: 'center',
                                paddingHorizontal: 30
                            }}
                        />
                    </Tarjeta>

                </ScrollView>
            </Panel>
        </Pantalla>
    );
}