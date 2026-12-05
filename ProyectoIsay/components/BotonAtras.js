import { Pressable } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";

export default function BotonAtras() {

    const router = useRouter();

    return (
        <Pressable onPress={() => router.back()}>
            <Ionicons
                name="arrow-back"
                size={26}
                color="#cad2c5"
            />
        </Pressable>
    );
}