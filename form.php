<!DOCTYPE html>
<html lang="pt-BR">
<head>
    <meta charset="UTF-8">
    <title>Confirmação de Presença - Casamento</title>
    <style>
        body { font-family: Arial, sans-serif; margin: 20px; }
        form { max-width: 400px; margin: auto; }
        label { display: block; margin-top: 10px; }
        input, select { width: 100%; padding: 8px; }
        button { margin-top: 20px; padding: 10px; background: #4CAF50; color: white; border: none; cursor: pointer; }
        .error { color: red; }
        .success { color: green; }
        .accompanying { margin-top: 10px; }
    </style>
    <script>
        function addAccompanying(max) {
            const container = document.getElementById('accompanying-container');
            const count = container.children.length;
            if (count < max) {
                const div = document.createElement('div');
                div.innerHTML = `<input type="text" name="accompanying[]" placeholder="Nome do acompanhante ${count + 1}" required>`;
                container.appendChild(div);
            }
        }
        function removeAccompanying() {
            const container = document.getElementById('accompanying-container');
            if (container.children.length > 0) {
                container.removeChild(container.lastChild);
            }
        }
    </script>
</head>
<body>
    <h1>Confirmação de Presença</h1>
    
    <?php
    $servername = "localhost";
    $username = "root";
    $password = "";
    $dbname = "wedding_site";
    
    $conn = new mysqli($servername, $username, $password, $dbname);
    if ($conn->connect_error) {
        die("Erro de conexão: " . $conn->connect_error);
    }
    
    $message = "";
    $showForm = false;
    $maxGuests = 0;
    
    if ($_SERVER["REQUEST_METHOD"] == "POST") {
        $phone = trim($_POST['phone']);
        
        $stmt = $conn->prepare("SELECT id, invites, max_guests FROM guests WHERE phone = ?");
        $stmt->bind_param("s", $phone);
        $stmt->execute();
        $result = $stmt->get_result();
        
        if ($result->num_rows > 0) {
            $row = $result->fetch_assoc();
            if ($row['invites'] > 0) {
                $showForm = true;
                $userId = $row['id'];
                $maxGuests = $row['max_guests'];
            } else {
                $message = "<p class='error'>Você não tem convites disponíveis.</p>";
            }
        } else {
            $message = "<p class='error'>Telefone não cadastrado. Entre em contato com os noivos.</p>";
        }
        $stmt->close();
        
        if (isset($_POST['attending'])) {
            $attending = (int)$_POST['attending'];
            $wantsGift = isset($_POST['wants_gift']) ? 1 : 0;
            $accompanying = isset($_POST['accompanying']) ? $_POST['accompanying'] : [];
            
            $stmt = $conn->prepare("UPDATE guests SET attending = ?, wants_gift = ?, response_timestamp = NOW() WHERE id = ?");
            $stmt->bind_param("iii", $attending, $wantsGift, $userId);
            if ($stmt->execute()) {
                // Inserir acompanhantes
                if (!empty($accompanying)) {
                    $stmt2 = $conn->prepare("INSERT INTO guests_accompanying (guest_id, name) VALUES (?, ?)");
                    foreach ($accompanying as $name) {
                        if (!empty(trim($name))) {
                            $stmt2->bind_param("is", $userId, trim($name));
                            $stmt2->execute();
                        }
                    }
                    $stmt2->close();
                }
                
                if ($wantsGift == 1) { 
                    header("Location: https://www.youtube.com/watch?v=e6RzmdfDF78" . $userId);
                    exit();
                } else {
                    header("Location: confirmed.php");
                    exit();
                }
            } else {
                $message = "<p class='error'>Erro ao salvar. Tente novamente.</p>";
            }
            $stmt->close();
            $showForm = false;
        }
    }
    
    $conn->close();
    ?>
    
    <?php echo $message; ?>
    
    <?php if (!$showForm): ?>
        <form method="POST">
            <label for="phone">Número de Telefone:</label>
            <input type="text" id="phone" name="phone" required placeholder="Ex.: 5511999999999">
            <button type="submit">Verificar</button>
        </form>
    <?php else: ?>
        <form method="POST">
            <input type="hidden" name="phone" value="<?php echo htmlspecialchars($phone); ?>">
            <label for="attending">Você estará presente?</label>
            <select id="attending" name="attending" required>
                <option value="">Selecione</option>
                <option value="1">Sim</option>
                <option value="0">Não</option>
            </select>
            <div class="accompanying">
                <p>Você pode levar até <?php echo $maxGuests; ?> acompanhantes.</p>
                <div id="accompanying-container"></div>
                <button type="button" onclick="addAccompanying(<?php echo $maxGuests; ?>)">Adicionar Acompanhante</button>
                <button type="button" onclick="removeAccompanying()">Remover Último</button>
            </div>
            <label><input type="checkbox" name="wants_gift" value="1"> Gostaria de comprar um presente?</label>
            <button type="submit">Confirmar</button>
        </form>
    <?php endif; ?>
</body>
</html>