<?php

/*
 * Mensagens de validação em português, mostradas no site quando um campo
 * do formulário é recusado pela API.
 */

return [
    'accepted' => 'Você precisa aceitar :attribute.',
    'array' => 'O campo :attribute é inválido.',
    'between' => [
        'array' => 'O campo :attribute deve ter entre :min e :max itens.',
        'file' => 'O arquivo :attribute deve ter entre :min e :max KB.',
        'numeric' => 'O campo :attribute deve estar entre :min e :max.',
        'string' => 'O campo :attribute deve ter entre :min e :max caracteres.',
    ],
    'boolean' => 'O campo :attribute deve ser sim ou não.',
    'confirmed' => 'A confirmação de :attribute não confere.',
    'current_password' => 'A senha atual está incorreta.',
    'email' => 'Informe um e-mail válido.',
    'exists' => 'O valor escolhido para :attribute não existe.',
    'file' => 'O campo :attribute deve ser um arquivo.',
    'image' => 'O campo :attribute deve ser uma imagem.',
    'in' => 'O valor escolhido para :attribute é inválido.',
    'integer' => 'O campo :attribute deve ser um número inteiro.',
    'max' => [
        'array' => 'O campo :attribute pode ter no máximo :max itens.',
        'file' => 'O arquivo :attribute pode ter no máximo :max KB.',
        'numeric' => 'O campo :attribute pode ser no máximo :max.',
        'string' => 'O campo :attribute pode ter no máximo :max caracteres.',
    ],
    'mimes' => 'O arquivo :attribute deve ser do tipo: :values.',
    'min' => [
        'array' => 'O campo :attribute deve ter pelo menos :min itens.',
        'file' => 'O arquivo :attribute deve ter pelo menos :min KB.',
        'numeric' => 'O campo :attribute deve ser pelo menos :min.',
        'string' => 'O campo :attribute deve ter pelo menos :min caracteres.',
    ],
    'numeric' => 'O campo :attribute deve ser um número.',
    'required' => 'Preencha o campo :attribute.',
    'string' => 'O campo :attribute deve ser um texto.',
    'unique' => 'Este :attribute já está em uso.',
    'url' => 'O campo :attribute deve ser um endereço válido.',

    'attributes' => [
        'email' => 'e-mail',
        'password' => 'senha',
        'current_password' => 'senha atual',
        'name' => 'nome',
        'role' => 'perfil',
        'terms' => 'os termos de uso',
        'photo' => 'foto',
        'credential_document' => 'documento da credencial',
        'credential_number' => 'número da credencial',
        'bio' => 'bio',
        'city' => 'cidade',
        'goal' => 'objetivo',
        'message' => 'mensagem',
        'title' => 'título',
        'body' => 'texto',
        'category' => 'categoria',
        'comment' => 'comentário',
        'rating' => 'nota',
        'reason' => 'motivo',
        'price' => 'valor',
        'plan' => 'plano',
        'coach_profile.price' => 'valor',
        'coach_profile.sport' => 'modalidade',
        'coach_profile.headline' => 'título do perfil',
        'coach_profile.about' => 'sobre você',
        'athlete_profile.modality' => 'modalidade',
        'athlete_profile.goal' => 'objetivo',
    ],
];
